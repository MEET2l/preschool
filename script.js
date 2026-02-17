/**
 * SpacECE India Foundation – Preschool Landing Page
 * JavaScript: Interactions, Animations, Accessibility
 * Version: 1.0.0
 */

"use strict";

/* =========================
   UTILITY HELPERS
========================= */

/**
 * Safely query a single element
 * @param {string} selector
 * @param {Element} [scope=document]
 * @returns {Element|null}
 */
const $ = (selector, scope = document) => scope.querySelector(selector);

/**
 * Safely query all elements
 * @param {string} selector
 * @param {Element} [scope=document]
 * @returns {NodeList}
 */
const $$ = (selector, scope = document) => scope.querySelectorAll(selector);

/* =========================
   DOM-READY INITIALIZER
========================= */
document.addEventListener("DOMContentLoaded", () => {
  initStickyHeader();
  initMobileMenu();
  initSmoothScroll();
  initScrollReveal();
  initCounterAnimation();
  initEnrollForm();
  initBackToTop();
  initActiveNavHighlight();
});

/* =========================
   STICKY HEADER EFFECT
========================= */
/**
 * Adds/removes .scrolled class to header based on scroll position.
 * The CSS handles the visual shadow change.
 */
function initStickyHeader() {
  const header = $("#header");
  if (!header) return;

  const SCROLL_THRESHOLD = 60;

  const onScroll = () => {
    if (window.scrollY > SCROLL_THRESHOLD) {
      header.classList.add("scrolled");
    } else {
      header.classList.remove("scrolled");
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll(); // run once on load in case page starts scrolled
}

/* =========================
   MOBILE MENU TOGGLE
========================= */
/**
 * Toggles navigation visibility on mobile.
 * Handles click-outside to close, escape key, and aria attributes.
 */
function initMobileMenu() {
  const hamburger = $("#hamburger");
  const nav = $("#mainNav");

  if (!hamburger || !nav) return;

  const openMenu = () => {
    hamburger.classList.add("active");
    hamburger.setAttribute("aria-expanded", "true");
    nav.classList.add("open");
    document.body.style.overflow = "hidden";
  };

  const closeMenu = () => {
    hamburger.classList.remove("active");
    hamburger.setAttribute("aria-expanded", "false");
    nav.classList.remove("open");
    document.body.style.overflow = "";
  };

  const toggleMenu = () => {
    const isOpen = nav.classList.contains("open");
    isOpen ? closeMenu() : openMenu();
  };

  // Toggle button
  hamburger.addEventListener("click", toggleMenu);

  // Close when a nav link is clicked
  $$(".nav__link", nav).forEach(link => {
    link.addEventListener("click", closeMenu);
  });

  // Close on Escape key
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && nav.classList.contains("open")) {
      closeMenu();
      hamburger.focus();
    }
  });

  // Close on outside click
  document.addEventListener("click", (e) => {
    const isInsideNav = nav.contains(e.target);
    const isHamburger = hamburger.contains(e.target);
    if (!isInsideNav && !isHamburger && nav.classList.contains("open")) {
      closeMenu();
    }
  });
}

/* =========================
   SMOOTH SCROLL
========================= */
/**
 * Smooth scrolls to anchor targets, accounting for sticky header height.
 */
function initSmoothScroll() {
  $$('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener("click", (e) => {
      const href = anchor.getAttribute("href");
      if (!href || href === "#") return;

      const target = $(href);
      if (!target) return;

      e.preventDefault();

      const headerHeight = parseInt(
        getComputedStyle(document.documentElement).getPropertyValue("--header-h"),
        10
      ) || 72;

      const targetY = target.getBoundingClientRect().top + window.scrollY - headerHeight - 12;

      window.scrollTo({ top: targetY, behavior: "smooth" });
    });
  });
}

/* =========================
   SCROLL REVEAL ANIMATION
========================= */
/**
 * Uses IntersectionObserver to add .revealed class to elements
 * with .reveal class when they enter the viewport.
 */
function initScrollReveal() {
  const elements = $$(".reveal");
  if (!elements.length) return;

  // Graceful degradation for browsers without IntersectionObserver
  if (!("IntersectionObserver" in window)) {
    elements.forEach(el => el.classList.add("revealed"));
    return;
  }

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          // Respect CSS animation-delay if set inline
          entry.target.classList.add("revealed");
          observer.unobserve(entry.target); // only animate once
        }
      });
    },
    {
      threshold: 0.12,
      rootMargin: "0px 0px -40px 0px",
    }
  );

  elements.forEach((el, index) => {
    // Stagger elements that don't already have a delay
    if (!el.style.animationDelay && !el.style.getPropertyValue("--delay")) {
      el.style.transitionDelay = `${Math.min(index * 0.07, 0.5)}s`;
    }
    observer.observe(el);
  });
}

/* =========================
   COUNTER / NUMBER ANIMATION
========================= */
/**
 * Animates stat numbers from 0 to their data-target value
 * when they come into view.
 */
function initCounterAnimation() {
  const counters = $$(".stat__num[data-target]");
  if (!counters.length) return;

  if (!("IntersectionObserver" in window)) {
    counters.forEach(el => {
      el.textContent = el.getAttribute("data-target");
    });
    return;
  }

  const animateCounter = (element, target, duration = 1800) => {
    let start = null;
    const startVal = 0;

    const step = (timestamp) => {
      if (!start) start = timestamp;
      const elapsed = timestamp - start;
      const progress = Math.min(elapsed / duration, 1);

      // Ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(startVal + (target - startVal) * eased);

      element.textContent = current;

      if (progress < 1) {
        requestAnimationFrame(step);
      } else {
        element.textContent = target;
      }
    };

    requestAnimationFrame(step);
  };

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const target = parseInt(entry.target.getAttribute("data-target"), 10);
          animateCounter(entry.target, target);
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.5 }
  );

  counters.forEach(counter => observer.observe(counter));
}

/* =========================
   ENROLL FORM (CTA)
========================= */
/**
 * Handles enrollment form submission with basic client-side validation
 * and shows a success toast notification.
 */
function initEnrollForm() {
  const enrollBtn = $("#enrollBtn");
  const toast = $("#toast");

  if (!enrollBtn) return;

  enrollBtn.addEventListener("click", handleEnrollSubmit);

  // Allow Enter key in inputs to trigger submit
  $$(".form-group__input").forEach(input => {
    input.addEventListener("keydown", (e) => {
      if (e.key === "Enter") handleEnrollSubmit();
    });
  });

  function handleEnrollSubmit() {
    const parentName = $("#parentName");
    const childAge  = $("#childAge");
    const phone     = $("#phone");
    const email     = $("#email");

    const errors = [];

    // Validate
    if (!parentName?.value.trim()) errors.push("parentName");
    if (!childAge?.value) errors.push("childAge");
    if (!phone?.value.trim() || phone.value.trim().length < 8) errors.push("phone");
    if (email?.value.trim() && !isValidEmail(email.value.trim())) errors.push("email");

    // Highlight errors
    [parentName, childAge, phone, email].forEach(input => {
      if (!input) return;
      input.style.borderColor = "";
    });

    if (errors.length > 0) {
      errors.forEach(id => {
        const el = $(`#${id}`);
        if (el) el.style.borderColor = "#ff6b6b";
      });

      // Focus first error
      const firstError = $(`#${errors[0]}`);
      firstError?.focus();
      return;
    }

    // Simulate successful submission
    enrollBtn.disabled = true;
    enrollBtn.textContent = "Sending...";

    setTimeout(() => {
      enrollBtn.disabled = false;
      enrollBtn.textContent = "🌟 Begin Your Child's Journey";

      // Clear form
      if (parentName) parentName.value = "";
      if (childAge) childAge.value = "";
      if (phone) phone.value = "";
      if (email) email.value = "";

      // Show toast
      showToast(toast);
    }, 1200);
  }
}

/**
 * Validates email format
 * @param {string} email
 * @returns {boolean}
 */
function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Shows a toast notification, then hides it after a delay
 * @param {Element} toastEl
 */
function showToast(toastEl) {
  if (!toastEl) return;

  toastEl.classList.add("show");

  setTimeout(() => {
    toastEl.classList.remove("show");
  }, 4500);
}

/* =========================
   BACK TO TOP BUTTON
========================= */
/**
 * Shows/hides back-to-top button based on scroll position.
 * Smooth scrolls to top on click.
 */
function initBackToTop() {
  const btn = $("#backToTop");
  if (!btn) return;

  const SHOW_AT = 500;

  const toggleVisibility = () => {
    if (window.scrollY > SHOW_AT) {
      btn.classList.add("visible");
    } else {
      btn.classList.remove("visible");
    }
  };

  window.addEventListener("scroll", toggleVisibility, { passive: true });
  toggleVisibility();

  btn.addEventListener("click", () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  });
}

/* =========================
   ACTIVE NAV HIGHLIGHT
========================= */
/**
 * Highlights the active navigation link based on the
 * currently visible section using IntersectionObserver.
 */
function initActiveNavHighlight() {
  const sections = $$("section[id], div[id]");
  const navLinks = $$(".nav__link");

  if (!sections.length || !navLinks.length) return;

  if (!("IntersectionObserver" in window)) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute("id");
          navLinks.forEach(link => {
            link.classList.remove("active");
            if (link.getAttribute("href") === `#${id}`) {
              link.classList.add("active");
            }
          });
        }
      });
    },
    {
      threshold: 0.35,
    }
  );

  sections.forEach(section => observer.observe(section));
}

/* =========================
   PROGRAM CARD HOVER TILT
========================= */
/**
 * Subtle 3D tilt effect on program cards on desktop.
 */
(function initCardTilt() {
  // Skip on touch devices
  if ("ontouchstart" in window) return;

  $$(".program-card, .gain-card, .learning-area").forEach(card => {
    card.addEventListener("mousemove", (e) => {
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width - 0.5;
      const y = (e.clientY - rect.top) / rect.height - 0.5;

      const tiltX = (y * -6).toFixed(2);
      const tiltY = (x * 6).toFixed(2);

      card.style.transform = `perspective(600px) rotateX(${tiltX}deg) rotateY(${tiltY}deg) translateY(-6px)`;
    });

    card.addEventListener("mouseleave", () => {
      card.style.transform = "";
    });
  });
})();

/* =========================
   LAZY LOAD POLISH
========================= */
/**
 * Adds loaded state to all images for fade-in.
 */
(function initImageLoad() {
  $$("img").forEach(img => {
    if (img.complete) {
      img.style.opacity = "1";
    } else {
      img.style.opacity = "0";
      img.style.transition = "opacity 0.4s ease";
      img.addEventListener("load", () => {
        img.style.opacity = "1";
      });
    }
  });
})();

/* =========================
   ACTIVE NAV LINK STYLE
========================= */
// Inject active state CSS dynamically
(function() {
  const style = document.createElement("style");
  style.textContent = `
    .nav__link.active {
      color: var(--gold);
      background: var(--gold-pale);
    }
  `;
  document.head.appendChild(style);
})();
