/**
 * TechNova – script.js
 * Vanilla JS · No frameworks · Mobile-first
 */

'use strict';

/* ── DOM REFERENCES ──────────────────────────────── */
const header      = document.getElementById('header');
const navToggle   = document.getElementById('navToggle');
const navMenu     = document.getElementById('navMenu');
const navLinks    = navMenu.querySelectorAll('.nav__link');
const contactForm = document.getElementById('contactForm');
const submitBtn   = document.getElementById('submitBtn');
const formSuccess = document.getElementById('formSuccess');
const backToTop   = document.getElementById('backToTop');

/* ── 1. STICKY HEADER ────────────────────────────── */
const headerObserver = new IntersectionObserver(
  ([entry]) => {
    header.classList.toggle('scrolled', !entry.isIntersecting);
  },
  { rootMargin: '-80px 0px 0px 0px' }
);
// Observe a sentinel at the top of the page
const sentinel = document.createElement('div');
sentinel.style.cssText = 'position:absolute;top:0;height:1px;width:1px;pointer-events:none;';
document.body.prepend(sentinel);
headerObserver.observe(sentinel);

/* ── 2. MOBILE NAV TOGGLE ────────────────────────── */
function openMenu() {
  navMenu.classList.add('is-open');
  navToggle.setAttribute('aria-expanded', 'true');
  document.body.style.overflow = 'hidden';
}

function closeMenu() {
  navMenu.classList.remove('is-open');
  navToggle.setAttribute('aria-expanded', 'false');
  document.body.style.overflow = '';
}

navToggle.addEventListener('click', () => {
  const isOpen = navToggle.getAttribute('aria-expanded') === 'true';
  isOpen ? closeMenu() : openMenu();
});

// Close menu when a link is tapped
navLinks.forEach(link => {
  link.addEventListener('click', closeMenu);
});

// Close menu on Escape key
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && navMenu.classList.contains('is-open')) {
    closeMenu();
    navToggle.focus();
  }
});

// Close menu when clicking outside
document.addEventListener('click', e => {
  if (
    navMenu.classList.contains('is-open') &&
    !navMenu.contains(e.target) &&
    !navToggle.contains(e.target)
  ) {
    closeMenu();
  }
});

/* ── 3. ACTIVE NAV LINK (SCROLL SPY) ────────────── */
const sections = document.querySelectorAll('main section[id]');

const sectionObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const id = entry.target.getAttribute('id');
        navLinks.forEach(link => {
          const href = link.getAttribute('href');
          link.classList.toggle('nav__link--active', href === `#${id}`);
        });
      }
    });
  },
  { rootMargin: '-30% 0px -60% 0px' }
);

sections.forEach(section => sectionObserver.observe(section));

/* ── 4. SCROLL-REVEAL ANIMATION ──────────────────── */
const revealElements = document.querySelectorAll(
  '.feature-card, .about__visual, .about__content, .section__header, .contact__form'
);

// Add reveal class and stagger delays to feature cards
revealElements.forEach((el, i) => {
  el.classList.add('reveal');
  if (el.classList.contains('feature-card')) {
    const delay = (i % 3) + 1;
    el.classList.add(`reveal--delay-${delay}`);
  }
});

const revealObserver = new IntersectionObserver(
  entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObserver.unobserve(entry.target);
      }
    });
  },
  { threshold: 0.12 }
);

revealElements.forEach(el => revealObserver.observe(el));

/* ── 5. BACK TO TOP BUTTON ───────────────────────── */
const scrollThreshold = 400;

window.addEventListener('scroll', () => {
  backToTop.classList.toggle('visible', window.scrollY > scrollThreshold);
}, { passive: true });

/* ── 6. CONTACT FORM VALIDATION ─────────────────── */
/**
 * Validate a single field.
 * Returns { valid: boolean, message: string }
 */
function validateField(input) {
  const value = input.value.trim();
  const id    = input.id;
  let message = '';

  if (!value) {
    message = 'This field is required.';
  } else if (id === 'email') {
    // RFC-ish email check
    const emailRx = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailRx.test(value)) {
      message = 'Please enter a valid email address.';
    }
  } else if (id === 'name' && value.length < 2) {
    message = 'Name must be at least 2 characters.';
  } else if (id === 'subject' && value.length < 3) {
    message = 'Subject must be at least 3 characters.';
  } else if (id === 'message' && value.length < 10) {
    message = 'Message must be at least 10 characters.';
  }

  return { valid: message === '', message };
}

function showFieldError(input, message) {
  const errorEl = document.getElementById(`${input.id}-error`);
  input.classList.toggle('has-error', !!message);
  if (errorEl) errorEl.textContent = message;
}

function clearFieldError(input) {
  showFieldError(input, '');
}

// Live validation on blur
const formInputs = contactForm.querySelectorAll('.form__input');
formInputs.forEach(input => {
  input.addEventListener('blur', () => {
    const { message } = validateField(input);
    showFieldError(input, message);
  });
  // Clear error while typing once it was shown
  input.addEventListener('input', () => {
    if (input.classList.contains('has-error')) {
      const { message } = validateField(input);
      showFieldError(input, message);
    }
  });
});

contactForm.addEventListener('submit', e => {
  e.preventDefault();

  let isValid = true;

  formInputs.forEach(input => {
    const { valid, message } = validateField(input);
    showFieldError(input, message);
    if (!valid) isValid = false;
  });

  if (!isValid) {
    // Focus the first invalid field
    const firstInvalid = contactForm.querySelector('.has-error');
    if (firstInvalid) firstInvalid.focus();
    return;
  }

  // Simulate async form submission
  submitBtn.disabled = true;
  submitBtn.querySelector('.btn__text').textContent = 'Sending…';

  setTimeout(() => {
    // Reset form
    contactForm.reset();
    formInputs.forEach(input => clearFieldError(input));

    // Show success message
    formSuccess.hidden = false;
    formSuccess.focus();

    // Restore button
    submitBtn.disabled = false;
    submitBtn.querySelector('.btn__text').textContent = 'Send Message';

    // Hide success message after 6 seconds
    setTimeout(() => {
      formSuccess.hidden = true;
    }, 6000);
  }, 1200);
});

/* ── 7. SMOOTH SCROLL POLYFILL FOR SAFARI ─────── */
// Modern browsers handle this via CSS scroll-behavior,
// but this handles anchor clicks explicitly for older Safari.
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const targetId = this.getAttribute('href');
    if (targetId === '#') return;
    const target = document.querySelector(targetId);
    if (!target) return;

    e.preventDefault();
    target.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // Update URL without triggering scroll
    history.pushState(null, '', targetId);

    // Move focus to target for accessibility
    if (!target.hasAttribute('tabindex')) {
      target.setAttribute('tabindex', '-1');
    }
    target.focus({ preventScroll: true });
  });
});

/* ── 8. REDUCED MOTION RESPECT ───────────────────── */
const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
function handleReducedMotion(mq) {
  if (mq.matches) {
    // Immediately show all reveal elements
    document.querySelectorAll('.reveal').forEach(el => {
      el.classList.add('is-visible');
    });
  }
}
handleReducedMotion(mediaQuery);
mediaQuery.addEventListener('change', handleReducedMotion);
