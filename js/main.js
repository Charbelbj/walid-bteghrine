/**
 * main.js — Salon Walid Bteghrine
 * Animation system: 9 blocks
 */

'use strict';

/* ── BLOCK 1: CUSTOM CURSOR ── */
(function initCursor() {
  const dot  = document.getElementById('cursorDot');
  const ring = document.getElementById('cursorRing');
  if (!dot || !ring) return;

  let mX = 0, mY = 0;
  let dX = 0, dY = 0;
  let rX = 0, rY = 0;

  document.addEventListener('mousemove', e => {
    mX = e.clientX;
    mY = e.clientY;
  });

  // Expand ring on hover
  const interactives = document.querySelectorAll('a, button, [data-magnetic]');
  interactives.forEach(el => {
    el.addEventListener('mouseenter', () => ring.classList.add('hovering'));
    el.addEventListener('mouseleave', () => ring.classList.remove('hovering'));
  });

  function loop() {
    // Dot follows tightly
    dX += (mX - dX) * 0.18;
    dY += (mY - dY) * 0.18;
    dot.style.left = dX + 'px';
    dot.style.top  = dY + 'px';

    // Ring follows lazily
    rX += (mX - rX) * 0.09;
    rY += (mY - rY) * 0.09;
    ring.style.left = rX + 'px';
    ring.style.top  = rY + 'px';

    requestAnimationFrame(loop);
  }
  loop();
})();

/* ── BLOCK 2: NAVBAR ── */
(function initNavbar() {
  const navbar    = document.getElementById('navbar');
  const hamburger = document.getElementById('hamburger');
  const overlay   = document.getElementById('mobileOverlay');
  const closeBtn  = document.getElementById('mobileClose');
  if (!navbar) return;

  window.addEventListener('scroll', () => {
    navbar.classList.toggle('scrolled', window.scrollY > 20);
  }, { passive: true });

  if (hamburger && overlay) {
    hamburger.addEventListener('click', () => {
      hamburger.classList.add('open');
      overlay.classList.add('open');
      document.body.style.overflow = 'hidden';
    });

    function closeOverlay() {
      hamburger.classList.remove('open');
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }

    if (closeBtn) closeBtn.addEventListener('click', closeOverlay);

    overlay.querySelectorAll('.mobile-link').forEach(link => {
      link.addEventListener('click', closeOverlay);
    });
  }
})();

/* ── BLOCK 3: HERO CHARACTER REVEAL ── */
(function initCharReveal() {
  const container = document.querySelector('.hero-heading[data-split]');
  if (!container) return;

  const lines = container.querySelectorAll('.char-line');
  let globalCharIdx = 0;

  lines.forEach((line, lineIdx) => {
    const text = line.textContent;
    line.textContent = '';

    text.split('').forEach(char => {
      const wrap = document.createElement('span');
      wrap.className = 'char-wrap';
      const delay = (globalCharIdx * 0.032 + lineIdx * 0.08).toFixed(3);
      wrap.style.animationDelay = delay + 's';
      wrap.textContent = char === ' ' ? '\u00A0' : char;
      line.appendChild(wrap);
      globalCharIdx++;
    });
  });

  // Trigger on next frame (fonts loaded)
  requestAnimationFrame(() => {
    requestAnimationFrame(() => {
      container.querySelectorAll('.char-wrap').forEach(w => w.classList.add('reveal'));
    });
  });

  // Draw hero line
  const heroLine = document.querySelector('.hero-line');
  if (heroLine) {
    setTimeout(() => heroLine.classList.add('drawn'), 500);
  }
})();

/* ── BLOCK 4: MAGNETIC BUTTONS ── */
(function initMagnetic() {
  const STRENGTH = 0.32;
  const RADIUS   = 80;

  document.querySelectorAll('[data-magnetic]').forEach(btn => {
    let ticking = false;
    let targetX = 0, targetY = 0;
    let currentX = 0, currentY = 0;
    let isHovered = false;

    btn.addEventListener('mouseenter', () => { isHovered = true; });

    btn.addEventListener('mousemove', e => {
      const rect = btn.getBoundingClientRect();
      const cx   = rect.left + rect.width  / 2;
      const cy   = rect.top  + rect.height / 2;
      const dx   = e.clientX - cx;
      const dy   = e.clientY - cy;
      const dist = Math.sqrt(dx * dx + dy * dy);

      if (dist < RADIUS) {
        const factor = (1 - dist / RADIUS) * STRENGTH;
        targetX = dx * factor;
        targetY = dy * factor;
      }

      if (!ticking) {
        ticking = true;
        requestAnimationFrame(() => {
          currentX += (targetX - currentX) * 0.15;
          currentY += (targetY - currentY) * 0.15;
          btn.style.transform = `translate(${currentX}px, ${currentY}px)`;
          ticking = false;
        });
      }
    });

    btn.addEventListener('mouseleave', () => {
      isHovered = false;
      targetX = 0;
      targetY = 0;
      btn.style.transition = 'transform 0.6s cubic-bezier(0.34, 1.56, 0.64, 1)';
      btn.style.transform = 'translate(0, 0)';
      setTimeout(() => {
        if (!isHovered) btn.style.transition = '';
      }, 650);
    });
  });
})();

/* ── BLOCK 5: FADE-IN OBSERVER ── */
(function initFadeIn() {
  const els = document.querySelectorAll('.fade-in');
  if (!els.length) return;

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;

      // Stagger siblings in the same parent
      const siblings = entry.target.parentElement.querySelectorAll('.fade-in:not(.visible)');
      siblings.forEach((sib, idx) => {
        setTimeout(() => sib.classList.add('visible'), idx * 80);
      });
      entry.target.classList.add('visible');
      observer.unobserve(entry.target);
    });
  }, { threshold: 0.1, rootMargin: '0px 0px 0px 0px' });

  els.forEach(el => observer.observe(el));
})();

/* ── BLOCK 6: STAT COUNTERS ── */
(function initCounters() {
  const statEls = document.querySelectorAll('.stat-number[data-target]');
  if (!statEls.length) return;

  function easeOutCubic(t) {
    return 1 - Math.pow(1 - t, 3);
  }

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el     = entry.target;
      const target = parseInt(el.dataset.target, 10);
      const dur    = 1800;
      const start  = performance.now();

      function tick(now) {
        const elapsed  = now - start;
        const progress = Math.min(elapsed / dur, 1);
        el.textContent = Math.floor(easeOutCubic(progress) * target);
        if (progress < 1) {
          requestAnimationFrame(tick);
        } else {
          el.textContent = target;
        }
      }

      requestAnimationFrame(tick);
      observer.unobserve(el);
    });
  }, { threshold: 0.5 });

  statEls.forEach(el => observer.observe(el));
})();

/* ── BLOCK 7: SERVICES ACCORDION + IMAGE SWAP ── */
(function initServices() {
  const accordItems = document.querySelectorAll('.accord-item');
  const imgSlots    = document.querySelectorAll('.service-img-slot');
  if (!accordItems.length) return;

  accordItems.forEach(item => {
    const btn = item.querySelector('.accord-btn');
    if (!btn) return;

    btn.addEventListener('click', () => {
      const service = item.dataset.service;
      const isOpen  = item.classList.contains('active');

      // Close all
      accordItems.forEach(i => i.classList.remove('active'));
      imgSlots.forEach(s => s.classList.remove('active'));

      if (!isOpen) {
        item.classList.add('active');
        const target = document.querySelector(`.service-img-slot[data-service="${service}"]`);
        if (target) target.classList.add('active');
      }
    });
  });
})();

/* ── BLOCK 8: EXPERIENCE DRAG SCROLL ── */
(function initExperience() {
  const wrapper = document.querySelector('.exp-track-wrapper');
  if (!wrapper) return;

  let isDragging = false;
  let startX, scrollLeft;

  wrapper.addEventListener('mousedown', e => {
    isDragging = true;
    wrapper.classList.add('dragging');
    startX     = e.pageX - wrapper.offsetLeft;
    scrollLeft = wrapper.scrollLeft;
  });

  wrapper.addEventListener('mouseleave', () => {
    isDragging = false;
    wrapper.classList.remove('dragging');
  });

  wrapper.addEventListener('mouseup', () => {
    isDragging = false;
    wrapper.classList.remove('dragging');
  });

  wrapper.addEventListener('mousemove', e => {
    if (!isDragging) return;
    e.preventDefault();
    const x    = e.pageX - wrapper.offsetLeft;
    const walk = (x - startX) * 1.4;
    wrapper.scrollLeft = scrollLeft - walk;
  });
})();

/* ── BLOCK 9: PARALLAX (hero blobs on scroll) ── */
(function initParallax() {
  const blob1 = document.querySelector('.blob-1');
  const blob2 = document.querySelector('.blob-2');
  const blob3 = document.querySelector('.blob-3');
  if (!blob1 && !blob2 && !blob3) return;

  let scrollY = 0;
  let rafId   = null;

  function updateParallax() {
    if (blob1) blob1.style.transform = `translateY(${scrollY * 0.10}px) rotate(${scrollY * 0.018}deg)`;
    if (blob2) blob2.style.transform = `translateY(${scrollY * -0.07}px) rotate(${scrollY * -0.014}deg)`;
    if (blob3) blob3.style.transform = `translateY(${scrollY * 0.05}px) rotate(${scrollY * 0.02}deg)`;
    rafId = null;
  }

  window.addEventListener('scroll', () => {
    scrollY = window.scrollY;
    if (!rafId) rafId = requestAnimationFrame(updateParallax);
  }, { passive: true });
})();

/* ── MARQUEE CLONE (for seamless loop) ── */
(function initMarquee() {
  const track = document.querySelector('.marquee-track');
  if (!track) return;
  // Clone inner content for seamless infinite loop
  const clone = track.cloneNode(true);
  track.parentElement.appendChild(clone);
})();
