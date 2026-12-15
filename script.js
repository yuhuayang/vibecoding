/* Vibe Code Your First Website — page interactions */
(function () {
  'use strict';

  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

  /* ---------- Mobile menu ---------- */
  var header = document.getElementById('siteHeader');
  var menuToggle = document.getElementById('menuToggle');
  var mobileMenu = document.getElementById('mobileMenu');

  function setMenu(open) {
    if (!header || !menuToggle || !mobileMenu) return;
    header.classList.toggle('menu-open', open);
    document.body.classList.toggle('menu-open', open);
    menuToggle.setAttribute('aria-expanded', String(open));
    menuToggle.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
    mobileMenu.setAttribute('aria-hidden', String(!open));
  }

  if (menuToggle) {
    menuToggle.addEventListener('click', function () {
      setMenu(!header.classList.contains('menu-open'));
    });

    mobileMenu.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        setMenu(false);
      });
    });

    document.addEventListener('keydown', function (event) {
      if (event.key === 'Escape' && header.classList.contains('menu-open')) {
        setMenu(false);
        menuToggle.focus();
      }
    });

    window.addEventListener('resize', function () {
      if (window.innerWidth > 960 && header.classList.contains('menu-open')) {
        setMenu(false);
      }
    });
  }

  /* ---------- Scroll reveal ---------- */
  var revealEls = document.querySelectorAll('.reveal');

  if ('IntersectionObserver' in window && !reduceMotion.matches) {
    var revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });

    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  } else {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  }

  /* ---------- FAQ accordion (one open at a time) ---------- */
  var faqItems = document.querySelectorAll('.faq-item');

  faqItems.forEach(function (item) {
    item.addEventListener('toggle', function () {
      if (!item.open) return;
      faqItems.forEach(function (other) {
        if (other !== item) other.open = false;
      });
    });
  });

  /* ---------- Scroll spy for desktop nav ---------- */
  var navLinks = document.querySelectorAll('.desktop-nav a');
  var spySections = [];

  navLinks.forEach(function (link) {
    var id = link.getAttribute('href').slice(1);
    var section = document.getElementById(id);
    if (section) spySections.push(section);
  });

  function setCurrentNav(id) {
    navLinks.forEach(function (link) {
      link.classList.toggle('is-current', link.getAttribute('href') === '#' + id);
    });
  }

  if ('IntersectionObserver' in window && spySections.length) {
    var spyObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) setCurrentNav(entry.target.id);
      });
    }, { rootMargin: '-38% 0px -55% 0px', threshold: 0 });

    spySections.forEach(function (section) {
      spyObserver.observe(section);
    });
  }

  /* ---------- Interactive lesson preview ---------- */
  var player = document.getElementById('demoPlayer');
  var playToggle = document.getElementById('playToggle');
  var fill = document.getElementById('timelineFill');
  var timeEl = document.getElementById('playerTime');
  var captionEl = document.getElementById('playerCaption');

  if (player && playToggle && fill && timeEl && captionEl) {
    var DURATION = 14000;
    var captions = [
      'Describe the site you want in plain English.',
      'AI turns your prompt into a working page.',
      'You refine the words, colors, and layout.',
      'Then publish it online and share the link.'
    ];
    var playing = false;
    var elapsed = 0;
    var lastTs = 0;
    var rafId = null;
    var lastCaption = -1;

    function formatTime(ms) {
      var total = Math.min(14, Math.floor(ms / 1000));
      return '0:' + String(total).padStart(2, '0');
    }

    function render() {
      var progress = Math.min(1, elapsed / DURATION);
      fill.style.width = (progress * 100).toFixed(2) + '%';
      timeEl.textContent = formatTime(elapsed) + ' / 0:14';

      if (elapsed > 0 && elapsed < DURATION) {
        var index = Math.min(captions.length - 1, Math.floor(elapsed / (DURATION / captions.length)));
        if (index !== lastCaption) {
          lastCaption = index;
          captionEl.textContent = captions[index];
        }
      }
    }

    function syncButton() {
      player.classList.toggle('is-playing', playing);
      playToggle.setAttribute('aria-pressed', String(playing));
      var label = 'Play lesson preview';
      if (playing) label = 'Pause lesson preview';
      else if (elapsed >= DURATION) label = 'Replay lesson preview';
      playToggle.setAttribute('aria-label', label);
    }

    function stop() {
      playing = false;
      if (rafId !== null) cancelAnimationFrame(rafId);
      rafId = null;
      syncButton();
    }

    function tick(ts) {
      if (!playing) return;
      var delta = ts - lastTs;
      lastTs = ts;
      elapsed += delta;

      if (elapsed >= DURATION) {
        elapsed = DURATION;
        fill.style.width = '100%';
        timeEl.textContent = '0:14 / 0:14';
        captionEl.textContent = 'That\'s the loop — describe, build, refine, publish.';
        lastCaption = -1;
        stop();
        return;
      }

      render();
      rafId = requestAnimationFrame(tick);
    }

    function start() {
      if (elapsed >= DURATION) {
        elapsed = 0;
        lastCaption = -1;
        render();
      }
      if (lastCaption === -1) render();
      playing = true;
      syncButton();
      lastTs = performance.now();
      rafId = requestAnimationFrame(tick);
    }

    playToggle.addEventListener('click', function () {
      if (playing) stop();
      else start();
    });

    // Keep the CSS class in sync when the button state changes from the keyboard.
    syncButton();
  }
})();
