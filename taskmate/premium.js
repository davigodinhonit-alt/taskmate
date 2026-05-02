/* ════════════════════════════════════════════════
   TaskMate — Warm Energetic Market Premium JS
   ════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* ── Progress bar ───────────────────────────── */
  var bar = document.createElement('div');
  bar.id = 'px-tm-bar';
  document.body.prepend(bar);

  window.addEventListener('scroll', function () {
    var total = document.body.scrollHeight - window.innerHeight;
    bar.style.width = (total > 0 ? (window.scrollY / total) * 100 : 0) + '%';
    var nav = document.querySelector('nav');
    if (nav) nav.classList.toggle('px-scrolled', window.scrollY > 60);
  }, { passive: true });

  /* ── Observer factory ───────────────────────── */
  function watch(el, thr, cb) {
    if (!el) return;
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { cb(e.target); }
      });
    }, { threshold: thr }).observe(el);
  }

  /* ── Counter animation ──────────────────────── */
  function counter(el) {
    var raw = el.textContent.trim();
    /* Patterns: "4,200+", "52k+", "4.97★", "€0", "34min" */
    var m;

    /* Integer with optional comma-thousands + suffix */
    m = raw.match(/^([€]?)([\d,]+)([k]?)(\+?)([★\w]*)$/);
    if (m) {
      var prefix  = m[1] || '';
      var numStr  = m[2].replace(/,/g, '');
      var kMult   = m[3] === 'k' ? 1000 : 1;
      var suffix  = (m[3] === 'k' ? 'k' : '') + (m[4] || '') + (m[5] || '');
      var target  = parseInt(numStr, 10) * kMult;
      var display = m[3] === 'k' ? Math.round(target / 1000) : target;
      var duration = 1300;
      var start = null;
      (function step(ts) {
        if (!start) start = ts;
        var p = Math.min((ts - start) / duration, 1);
        var e = 1 - Math.pow(1 - p, 4); /* easeOutQuart */
        var cur = Math.round(display * e);
        var fmt = m[3] === 'k'
          ? cur + ''
          : cur.toLocaleString('en-IE');
        el.textContent = prefix + fmt + suffix;
        if (p < 1) requestAnimationFrame(step);
      })(performance.now());
      return;
    }

    /* Decimal like "4.97★" */
    m = raw.match(/^([\d]+)\.([\d]+)(.*)$/);
    if (m) {
      var intPart  = parseInt(m[1], 10);
      var decPart  = parseInt(m[2], 10);
      var suf2     = m[3] || '';
      var full     = parseFloat(m[1] + '.' + m[2]);
      var dur2     = 1200;
      var s2       = null;
      (function step2(ts) {
        if (!s2) s2 = ts;
        var p2 = Math.min((ts - s2) / dur2, 1);
        var e2 = 1 - Math.pow(1 - p2, 3);
        var cur2 = (full * e2).toFixed(2);
        el.textContent = cur2 + suf2;
        if (p2 < 1) requestAnimationFrame(step2);
      })(performance.now());
    }
  }

  /* ── Hero stats: fire counters on load ─────── */
  var heroStats = document.querySelectorAll('.h-stat-n');
  if (heroStats.length) {
    var statObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (!e.isIntersecting) return;
        statObs.disconnect();
        heroStats.forEach(function (n, i) {
          setTimeout(function () { counter(n); }, i * 120);
        });
      });
    }, { threshold: 0.5 });
    statObs.observe(heroStats[0]);
  }

  /* ── Stats band counters ────────────────────── */
  var statsBand = document.querySelector('.stats-band');
  if (statsBand) {
    watch(statsBand, 0.3, function () {
      statsBand.querySelectorAll('[class*="stat-n"], strong, b').forEach(function (n, i) {
        if (/[\d]/.test(n.textContent)) {
          setTimeout(function () { counter(n); }, i * 130);
        }
      });
    });
  }

  /* ── Stagger groups ─────────────────────────── */
  [
    { sel: '.services-grid', thr: 0.06 },
    { sel: '.taskers-grid',  thr: 0.06 },
    { sel: '.testi-grid',    thr: 0.08 },
  ].forEach(function (cfg) {
    var el = document.querySelector(cfg.sel);
    if (!el) return;
    el.classList.add('px-stagger');
    watch(el, cfg.thr, function (t) { t.classList.add('px-visible'); });
  });

  /* ── Hero cards: fire on page load ─────────── */
  var heroCards = document.querySelector('.hero-cards');
  if (heroCards) {
    heroCards.classList.add('px-stagger');
    /* Trigger immediately — hero is always visible */
    requestAnimationFrame(function () {
      requestAnimationFrame(function () {
        heroCards.classList.add('px-visible');
      });
    });
  }

})();
