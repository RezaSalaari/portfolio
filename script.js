/* Reza Salarai — Portfolio interactions */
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
   * Header: scroll state, scroll progress, active section
   * ------------------------------------------------------------------ */
  const header = $('.site-header');
  const scrollBar = $('#scrollBar');
  let scrollTicking = false;

  const updateOnScroll = () => {
    const y = window.scrollY;
    if (header) header.classList.toggle('scrolled', y > 24);
    if (scrollBar) {
      const max = document.documentElement.scrollHeight - window.innerHeight;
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
  const navSections = ['home', 'work', 'about', 'services', 'contact']
    .map(id => document.getElementById(id))
    .filter(Boolean);

  if ('IntersectionObserver' in window && navSections.length) {
    const navObserver = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const hash = `#${entry.target.id}`;
        navLinks.forEach((link) => {
          const isActive = link.getAttribute('href') === hash;
          link.classList.toggle('active', isActive);
          if (isActive) link.setAttribute('aria-current', 'location');
          else link.removeAttribute('aria-current');
        });
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    navSections.forEach((section) => navObserver.observe(section));
  }

  /* ------------------------------------------------------------------ *
   * Mobile menu
   * ------------------------------------------------------------------ */
  const menuToggle = $('#menuToggle');
  const mobileMenu = $('#mobileMenu');
  let menuOpen = false;

  const setMenu = (open) => {
    if (!menuToggle || !mobileMenu) return;
    menuOpen = open;
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.classList.toggle('open', open);
    if (open) {
      mobileMenu.removeAttribute('aria-hidden');
    } else {
      mobileMenu.setAttribute('aria-hidden', 'true');
    }
  };

  if (menuToggle && mobileMenu) {
    menuToggle.addEventListener('click', () => setMenu(!menuOpen));
    $$('a', mobileMenu).forEach((link) => link.addEventListener('click', () => setMenu(false)));

    document.addEventListener('click', (event) => {
      if (menuOpen && !event.target.closest('.header-inner')) setMenu(false);
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape' && menuOpen) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', () => {
      if (window.innerWidth > 980 && menuOpen) setMenu(false);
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
    }, { threshold: 0.12, rootMargin: '0px 0px -6% 0px' });

    revealEls.forEach((el) => revealObserver.observe(el));
  }

  /* ------------------------------------------------------------------ *
   * Animated statistics
   * ------------------------------------------------------------------ */
  const counters = $$('[data-count]');

  const animateCounter = (el) => {
    const target = parseFloat(el.dataset.count);
    const decimals = parseInt(el.dataset.decimals || '0', 10);
    const duration = 1500;
    const start = performance.now();

    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = (target * eased).toFixed(decimals);
      if (progress < 1) window.requestAnimationFrame(tick);
      else el.textContent = target.toFixed(decimals);
    };
    window.requestAnimationFrame(tick);
  };

  if (!reduceMotion && 'IntersectionObserver' in window && counters.length) {
    const counterObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        el.textContent = (0).toFixed(parseInt(el.dataset.decimals || '0', 10));
        animateCounter(el);
        observer.unobserve(el);
      });
    }, { threshold: 0.6 });
    counters.forEach((el) => counterObserver.observe(el));
  }

  /* ------------------------------------------------------------------ *
   * Cursor glow (subtle, desktop pointers only)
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
   * Case-study data
   * ------------------------------------------------------------------ */
  const projects = {
    lumen: {
      title: 'Lumen',
      subtitle: 'Making personal finance feel calm, clear and genuinely useful.',
      tags: ['Product Design', 'Fintech', '2026'],
      meta: [['Role', 'Lead Product Designer'], ['Timeline', '12 weeks'], ['Platform', 'iOS · Web'], ['Year', '2026']],
      challenge: "Lumen's users had access to more financial data than ever, but checking their money felt like homework. Onboarding was long, insights were buried in charts and the brand looked like every other banking app.",
      approach: "I led product design end to end: user interviews, a simplified four-step onboarding, and a calmer visual language built around one clear 'available to spend' number. Alongside the interface, I created a modular design system the team could extend without losing consistency.",
      outcome: "The new experience launched on iOS and web in early 2026. Activation rose sharply, support tickets dropped, and the refreshed identity gave Lumen a distinct, trustworthy voice in a crowded market.",
      results: [['+38%', 'New-user activation'], ['4.8/5', 'App Store rating'], ['−27%', 'Support requests']],
      tools: ['Figma', 'Design System', 'Prototyping', 'React']
    },
    nomad: {
      title: 'Nomad',
      subtitle: 'A travel planner that makes planning the trip almost as good as the trip itself.',
      tags: ['Mobile App', 'Travel', '2025'],
      meta: [['Role', 'Product Designer'], ['Timeline', '8 weeks'], ['Platform', 'iOS · Android'], ['Year', '2025']],
      challenge: "Planning a trip usually means juggling ten browser tabs, screenshots and group chats. Nomad's founders wanted one calm place where travellers could turn a vague 'let's go to Japan' into a real, day-by-day plan.",
      approach: "Working closely with the founding team, I shaped the end-to-end mobile experience — from an inspiration-first onboarding to a collaborative itinerary builder. The interface pairs editorial travel imagery with practical, glanceable daily cards.",
      outcome: "Nomad launched its beta to a waitlist of more than 2,000 travellers. Testers called it 'the first travel app that doesn't stress me out', and 62% returned within their first week.",
      results: [['2,000+', 'Beta waitlist sign-ups'], ['62%', 'Week-one return rate'], ['4.7/5', 'Beta tester rating']],
      tools: ['Figma', 'Prototyping', 'User Testing', 'Design System']
    },
    vela: {
      title: 'Vela',
      subtitle: 'An editorial storefront for a slow-living homeware label.',
      tags: ['Web Design', 'E-commerce', '2025'],
      meta: [['Role', 'Design & Development'], ['Timeline', '6 weeks'], ['Platform', 'Shopify storefront'], ['Year', '2025']],
      challenge: "Vela's handmade ceramics were beautiful, but their old template store hid them behind cramped grids and generic product pages. The brand needed a home that felt as considered as the objects it sold.",
      approach: "I designed and built an editorial storefront around generous whitespace, warm natural tones and a custom product gallery. Large serif headlines, soft motion and a mobile-first layout let the products take centre stage while keeping the path to checkout effortless.",
      outcome: "The new store launched ahead of Vela's spring collection. Shoppers spent longer on product pages, conversion climbed, and the site now loads in under a second and a half on mobile.",
      results: [['+31%', 'Conversion rate'], ['+24%', 'Average order value'], ['1.4s', 'Mobile load time']],
      tools: ['Figma', 'Webflow', 'Shopify', 'GSAP']
    },
    forma: {
      title: 'Forma',
      subtitle: 'A confident identity for a studio that designs quiet, enduring spaces.',
      tags: ['Brand Identity', 'Architecture', '2024'],
      meta: [['Role', 'Brand Designer'], ['Timeline', '5 weeks'], ['Deliverables', 'Identity & guidelines'], ['Year', '2024']],
      challenge: "Forma was winning awards for its architecture, yet its brand told a different story: a generic logo, inconsistent templates and a portfolio that looked like every other studio's. They needed an identity as assured as the spaces they design.",
      approach: "I built the identity around a bold serif wordmark, a warm architectural palette and a flexible arch motif that works from business cards to building hoardings. A concise set of guidelines and ready-to-use templates made the system easy for the two-person team to run themselves.",
      outcome: "Forma rolled out the new identity across its website, proposals and site signage in under a month. The studio now shows up consistently at every touchpoint — and the new website has tripled qualified enquiries.",
      results: [['3×', 'Qualified enquiries'], ['42%', 'Faster proposal turnaround'], ['100%', 'Brand consistency']],
      tools: ['Figma', 'Illustrator', 'Art Direction', 'Brand Guidelines']
    }
  };

  /* ------------------------------------------------------------------ *
   * Case-study dialog
   * ------------------------------------------------------------------ */
  const dialog = $('#caseDialog');
  const dialogArt = $('#dialogArt');
  const dialogContent = $('#dialogContent');
  const dialogClose = $('#dialogClose');
  const projectOrder = Object.keys(projects);
  let currentSlug = null;
  let currentTrigger = null;

  const renderCase = (slug) => {
    const project = projects[slug];
    if (!project) return;

    currentSlug = slug;

    const sourceCard = $(`.project-card[data-project="${slug}"]`);
    const sourceArt = $('.project-art', sourceCard || document);
    if (dialogArt) {
      dialogArt.innerHTML = '';
      if (sourceArt) {
        const clone = sourceArt.cloneNode(true);
        clone.setAttribute('aria-hidden', 'true');
        dialogArt.appendChild(clone);
      }
    }

    const nextSlug = projectOrder[(projectOrder.indexOf(slug) + 1) % projectOrder.length];
    const nextTitle = projects[nextSlug].title;

    dialogContent.innerHTML = `
      <div class="case-head">
        <div>
          <h2 class="case-title" id="caseTitle" tabindex="-1">${project.title}</h2>
          <p class="case-subtitle">${project.subtitle}</p>
        </div>
        <div class="case-tags">${project.tags.map(tag => `<span>${tag}</span>`).join('')}</div>
      </div>
      <div class="case-meta">
        ${project.meta.map(([label, value]) => `<div><span>${label}</span><strong>${value}</strong></div>`).join('')}
      </div>
      <div class="case-grid">
        <section class="case-block"><h3>The challenge</h3><p>${project.challenge}</p></section>
        <section class="case-block"><h3>The approach</h3><p>${project.approach}</p></section>
        <section class="case-block"><h3>The outcome</h3><p>${project.outcome}</p></section>
      </div>
      <div class="case-results" aria-label="Project results">
        ${project.results.map(([value, label]) => `<div class="case-result"><strong>${value}</strong><span>${label}</span></div>`).join('')}
      </div>
      <div class="case-tools" aria-label="Tools and deliverables">
        ${project.tools.map(tool => `<span>${tool}</span>`).join('')}
      </div>
      <div class="case-footer">
        <p>Like the sound of this? Your project could be next.</p>
        <div class="case-footer-actions">
          <button type="button" class="btn btn-ghost" id="nextProject" data-next="${nextSlug}">Next project: ${nextTitle} <svg class="icon"><use href="#i-arrow"/></svg></button>
        </div>
      </div>
    `;

    const nextButton = $('#nextProject', dialogContent);
    if (nextButton) {
      nextButton.addEventListener('click', () => {
        renderCase(nextButton.dataset.next);
        if (dialog) dialog.scrollTop = 0;
        const title = $('#caseTitle', dialogContent);
        if (title) title.focus({ preventScroll: true });
      });
    }
  };

  const openCase = (slug, trigger) => {
    if (!dialog || !projects[slug]) return;
    currentTrigger = trigger || null;
    renderCase(slug);
    if (typeof dialog.showModal === 'function') {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute('open', '');
    }
    document.body.classList.add('modal-open');
    dialog.scrollTop = 0;
    window.requestAnimationFrame(() => {
      if (dialogClose) dialogClose.focus({ preventScroll: true });
    });
  };

  const closeCase = () => {
    if (!dialog) return;
    if (typeof dialog.close === 'function' && dialog.open) dialog.close();
    else {
      dialog.removeAttribute('open');
      document.body.classList.remove('modal-open');
    }
  };

  if (dialog) {
    $$('.project-hit').forEach((button) => {
      button.addEventListener('click', () => {
        const card = button.closest('.project-card');
        if (card) openCase(card.dataset.project, button);
      });
    });

    if (dialogClose) dialogClose.addEventListener('click', closeCase);

    // Clicking the dimmed backdrop closes the dialog
    dialog.addEventListener('click', (event) => {
      if (event.target === dialog) closeCase();
    });

    dialog.addEventListener('close', () => {
      document.body.classList.remove('modal-open');
      if (currentTrigger) currentTrigger.focus({ preventScroll: true });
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
    copyBtn.addEventListener('click', async () => {
      const email = copyBtn.dataset.email || 'hello@rezasalarai.com';
      const copied = await copyText(email);
      if (copied) {
        copyBtn.textContent = 'Copied ✓';
        showToast('Email address copied to clipboard');
        window.setTimeout(() => { copyBtn.textContent = 'Copy'; }, 2200);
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

    [nameInput, emailInput, messageInput].forEach((input) => {
      input.addEventListener('input', () => {
        if (input.closest('.field')?.classList.contains('invalid')) validateField(input);
        if (formErrorEl.classList.contains('show')) {
          formErrorEl.classList.remove('show');
          formErrorEl.textContent = '';
        }
      });
      input.addEventListener('blur', () => {
        if (input.value.trim() !== '') validateField(input);
      });
    });

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      formErrorEl.classList.remove('show');
      formStatusEl.classList.remove('show');

      const results = [nameInput, emailInput, messageInput].map((input) => validateField(input));
      const firstInvalid = [nameInput, emailInput, messageInput].find((input) => !checks[input.name]());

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

      const subject = `Project inquiry — ${topic} (${name})`;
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

      const mailto = `mailto:hello@rezasalarai.com?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;

      formStatusEl.textContent = 'Opening your email app with your message… If nothing happens, email hello@rezasalarai.com directly.';
      formStatusEl.classList.add('show');
      window.location.href = mailto;
    });
  }
})();
