/* Reza Salari — Backend Engineer Portfolio */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (selector, scope = document) => scope.querySelector(selector);
  const $$ = (selector, scope = document) => Array.from(scope.querySelectorAll(selector));

  /* ------------------------------------------------------------------ *
   * Footer year
   * ------------------------------------------------------------------ */
  const yearEl = $('#year');
  if (yearEl) yearEl.textContent = String(Math.max(2026, new Date().getFullYear()));

  /* ------------------------------------------------------------------ *
   * Header: scroll state, progress bar, active nav link
   * ------------------------------------------------------------------ */
  const header = $('#siteHeader');
  const scrollBar = $('#scrollBar');
  let scrollTicking = false;

  const updateOnScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 24);
    if (scrollBar) {
      const max = root.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      scrollBar.style.transform = `scaleX(${progress})`;
    }
    scrollTicking = false;
  };

  window.addEventListener('scroll', () => {
    if (!scrollTicking) {
      scrollTicking = true;
      window.requestAnimationFrame(updateOnScroll);
    }
  }, { passive: true });
  updateOnScroll();

  const navLinks = $$('.nav-link');
  const navSections = ['home', 'about', 'experience', 'projects', 'stack', 'contact']
    .map((id) => document.getElementById(id))
    .filter(Boolean);

  const setActiveNav = (id) => {
    const hash = `#${id}`;
    navLinks.forEach((link) => {
      const isActive = link.getAttribute('href') === hash;
      link.classList.toggle('active', isActive);
      if (isActive) link.setAttribute('aria-current', 'location');
      else link.removeAttribute('aria-current');
    });
  };

  if ('IntersectionObserver' in window && navSections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) setActiveNav(entry.target.id);
      });
    }, { rootMargin: '-42% 0px -52% 0px', threshold: 0 });
    navSections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------ *
   * Mobile menu
   * ------------------------------------------------------------------ */
  const menuToggle = $('#menuToggle');
  const mobileMenu = $('#mobileMenu');
  const menuBackground = $$('main, .site-footer');
  let menuOpen = false;
  let menuFocusTimer = null;

  const setMenu = (open, restoreFocus = false) => {
    if (!menuToggle || !mobileMenu) return;
    menuOpen = open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.classList.toggle('open', open);
    mobileMenu.setAttribute('aria-hidden', String(!open));
    mobileMenu.inert = !open;
    menuBackground.forEach((el) => { el.inert = open; });
    document.body.classList.toggle('menu-open', open);
    window.clearTimeout(menuFocusTimer);

    if (open) {
      // Wait one frame so the overlay finishes switching from visibility:hidden
      // to visible, then move keyboard focus to the first destination.
      menuFocusTimer = window.setTimeout(() => {
        if (!menuOpen) return;
        const firstLink = $('.mobile-link', mobileMenu);
        if (firstLink) firstLink.focus({ preventScroll: true });
      }, 80);
    } else if (restoreFocus) {
      menuToggle.focus({ preventScroll: true });
    }
  };

  if (menuToggle && mobileMenu) {
    mobileMenu.inert = true;
    menuToggle.addEventListener('click', () => setMenu(!menuOpen));
    $$('a', mobileMenu).forEach((link) => link.addEventListener('click', () => setMenu(false)));

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuOpen) setMenu(false, true);
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 960 && menuOpen) setMenu(false);
    });
  }

  /* ------------------------------------------------------------------ *
   * Reveal on scroll
   * ------------------------------------------------------------------ */
  const revealEls = $$('.reveal');
  if (reduceMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach((el) => el.classList.add('is-visible'));
  } else {
    const revealObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        entry.target.classList.add('is-visible');
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -5% 0px' });

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------ *
   * Animated statistics
   * ------------------------------------------------------------------ */
  const counters = $$('[data-count]');

  const formatCount = (value, el) => {
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    let text = value.toFixed(decimals);
    if (el.dataset.separator === 'true') {
      const parts = text.split('.');
      parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      text = parts.join('.');
    }
    return `${el.dataset.prefix || ''}${text}${el.dataset.suffix || ''}`;
  };

  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    if (Number.isNaN(target)) return;
    const duration = 1400;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = formatCount(target * eased, el);
      if (progress < 1) window.requestAnimationFrame(tick);
      else el.textContent = formatCount(target, el);
    };
    window.requestAnimationFrame(tick);
  };

  if (!reduceMotion && 'IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        animateCounter(entry.target);
        observer.unobserve(entry.target);
      });
    }, { threshold: 0.55 });
    counters.forEach((el) => counterObserver.observe(el));
  }

  /* ------------------------------------------------------------------ *
   * Cursor glow — subtle, fine pointers only
   * ------------------------------------------------------------------ */
  const glow = $('#cursorGlow');
  if (glow && !reduceMotion && window.matchMedia('(pointer: fine)').matches) {
    let targetX = window.innerWidth / 2;
    let targetY = window.innerHeight / 2;
    let x = targetX;
    let y = targetY;
    let active = false;
    let rafId = null;

    const renderGlow = () => {
      x += (targetX - x) * 0.085;
      y += (targetY - y) * 0.085;
      glow.style.transform = `translate3d(${(x - 280).toFixed(1)}px, ${(y - 280).toFixed(1)}px, 0)`;
      if (active) rafId = window.requestAnimationFrame(renderGlow);
      else rafId = null;
    };

    window.addEventListener('pointermove', (event) => {
      if (event.pointerType !== 'mouse') return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!active) {
        active = true;
        glow.classList.add('on');
        if (!rafId) rafId = window.requestAnimationFrame(renderGlow);
      }
    }, { passive: true });

    document.addEventListener('mouseleave', () => {
      active = false;
      glow.classList.remove('on');
    });
  }

  /* ------------------------------------------------------------------ *
   * Copy email + toast
   * ------------------------------------------------------------------ */
  const copyBtn = $('#copyEmail');
  const toast = $('#toast');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => toast.classList.remove('show'), 2600);
  };

  const copyText = async (text) => {
    if (navigator.clipboard && window.isSecureContext) {
      try {
        await navigator.clipboard.writeText(text);
        return true;
      } catch (error) { /* fall through to legacy copy */ }
    }
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    let copied = false;
    try { copied = document.execCommand('copy'); } catch (error) { copied = false; }
    area.remove();
    return copied;
  };

  if (copyBtn) {
    const copyLabel = $('span', copyBtn);
    const copyIcon = $('use', copyBtn);
    let resetTimer = null;

    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || 'r3za.salari@gmail.com';
      const copied = await copyText(email);

      if (copied) {
        if (copyLabel) copyLabel.textContent = 'Copied';
        if (copyIcon) copyIcon.setAttribute('href', '#i-check');
        copyBtn.classList.add('copied');
        showToast('Email address copied to clipboard');
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          if (copyLabel) copyLabel.textContent = 'Copy';
          if (copyIcon) copyIcon.setAttribute('href', '#i-copy');
          copyBtn.classList.remove('copied');
        }, 2200);
      } else {
        showToast(`Email: ${email}`);
      }
    });
  }

  /* ------------------------------------------------------------------ *
   * Contact form — validates, then opens the visitor's email app
   * ------------------------------------------------------------------ */
  const form = $('#contactForm');
  if (form) {
    const nameInput = $('#name', form);
    const emailInput = $('#email', form);
    const topicInput = $('#topic', form);
    const messageInput = $('#message', form);
    const formErrorEl = $('#formError');
    const formStatusEl = $('#formStatus');
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const requiredInputs = [nameInput, emailInput, messageInput];

    const checks = {
      name: () => nameInput.value.trim().length >= 2,
      email: () => emailPattern.test(emailInput.value.trim()),
      message: () => messageInput.value.trim().length >= 10
    };

    const validateField = (input) => {
      const valid = checks[input.name] ? checks[input.name]() : true;
      const field = input.closest('.field');
      if (field) field.classList.toggle('invalid', !valid);
      input.setAttribute('aria-invalid', String(!valid));
      return valid;
    };

    const clearErrors = () => {
      formErrorEl.classList.remove('show');
      formErrorEl.textContent = '';
    };

    requiredInputs.forEach((input) => {
      input.addEventListener('input', () => {
        if (input.closest('.field')?.classList.contains('invalid')) validateField(input);
        if (formErrorEl.classList.contains('show')) clearErrors();
      });
      input.addEventListener('blur', () => {
        if (input.value.trim() !== '') validateField(input);
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      clearErrors();
      formStatusEl.classList.remove('show');
      formStatusEl.textContent = '';

      const results = requiredInputs.map(validateField);
      const firstInvalid = requiredInputs.find((input) => !checks[input.name]());

      if (results.includes(false) || firstInvalid) {
        formErrorEl.textContent = 'Please check the highlighted fields and try again.';
        formErrorEl.classList.add('show');
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      const name = nameInput.value.trim();
      const email = emailInput.value.trim();
      const topic = topicInput.value;
      const message = messageInput.value.trim();

      const subject = `${topic} — ${name}`;
      const body = [
        'Hi Reza,',
        '',
        message,
        '',
        '—',
        `Name: ${name}`,
        `Email: ${email}`,
        `Topic: ${topic}`
      ].join('\n');

      const mailto = `mailto:r3za.salari@gmail.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      formStatusEl.textContent = 'Opening your email app with your message… If nothing happens, email r3za.salari@gmail.com directly.';
      formStatusEl.classList.add('show');
      window.location.href = mailto;
    });
  }
})();
