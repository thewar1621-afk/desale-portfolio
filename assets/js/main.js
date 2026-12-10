(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var root = document.documentElement;
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Theme toggle (remembered in localStorage) */
  var themeBtn = $('#theme');
  function paintTheme() {
    themeBtn.setAttribute('aria-label', root.dataset.theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  }
  themeBtn.addEventListener('click', function () {
    root.dataset.theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('theme', root.dataset.theme); } catch (e) {}
    paintTheme();
  });
  paintTheme();

  /* Mobile menu */
  var burger = $('#burger'), menu = $('#menu');
  function setMenu(open) {
    menu.classList.toggle('open', open);
    burger.setAttribute('aria-expanded', open);
    burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  burger.addEventListener('click', function () { setMenu(!menu.classList.contains('open')); });
  menu.addEventListener('click', function (e) { if (e.target.tagName === 'A') setMenu(false); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') setMenu(false); });

  /* Typing effect for the role line */
  var roles = ['Information Systems Student', 'Web Developer'], typed = $('#typed');
  if (!reduce) {
    var r = 0, c = 0, del = false;
    (function tick() {
      var word = roles[r];
      c += del ? -1 : 1;
      typed.textContent = word.slice(0, c);
      var wait = del ? 40 : 85;
      if (!del && c === word.length) { del = true; wait = 1600; }
      else if (del && c === 0) { del = false; r = (r + 1) % roles.length; wait = 350; }
      setTimeout(tick, wait);
    })();
  }

  /* Scroll progress bar */
  var bar = $('#bar');
  function progress() {
    var h = root.scrollHeight - innerHeight;
    bar.style.width = (h > 0 ? scrollY / h * 100 : 0) + '%';
  }
  addEventListener('scroll', progress, { passive: true });
  progress();

  /* Reveal on scroll + active nav link */
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.12 });
    $$('.rv').forEach(function (el) { io.observe(el); });

    var links = $$('#menu a');
    var spy = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.isIntersecting) links.forEach(function (a) { a.classList.toggle('act', a.getAttribute('href') === '#' + e.target.id); });
      });
    }, { rootMargin: '-45% 0px -50% 0px' });
    $$('main section').forEach(function (s) { spy.observe(s); });
    root.classList.add('reveal-ready');
  } else {
    $$('.rv').forEach(function (el) { el.classList.add('in'); });
  }

  /* Project filtering and expandable cards */
  var fbtns = $$('.filters button'), cards = $$('.proj');
  fbtns.forEach(function (b) {
    b.addEventListener('click', function () {
      fbtns.forEach(function (x) { x.classList.toggle('on', x === b); });
      cards.forEach(function (c) { c.classList.toggle('out', b.dataset.f !== 'all' && c.dataset.cat !== b.dataset.f); });
    });
  });
  $$('.more').forEach(function (b) {
    b.addEventListener('click', function () {
      var d = b.nextElementSibling, open = b.getAttribute('aria-expanded') === 'true';
      b.setAttribute('aria-expanded', !open);
      b.textContent = open ? 'Show details' : 'Hide details';
      d.hidden = open;
    });
  });

  /* Contact form: sends through FormSubmit, falls back to the visitor's email app */
  var TO = 'desaleberihun14@gmail.com';
  var form = $('#form'), status = $('#status');
  function say(msg, cls) { status.textContent = msg; status.className = cls || ''; }
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var f = form.elements, ok = true;
    ['name', 'email', 'message'].forEach(function (k) {
      var bad = !f[k].value.trim() || (k === 'email' && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f[k].value));
      f[k].classList.toggle('bad', bad);
      if (bad) ok = false;
    });
    if (!ok) { say('Please fill in your name, a valid email and a message.', 'err'); return; }
    if (f._honey.value) return;
    var btn = form.querySelector('button');
    btn.disabled = true; say('Sending…');
    fetch('https://formsubmit.co/ajax/' + TO, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({ name: f.name.value, email: f.email.value, message: f.message.value, _subject: 'Portfolio message from ' + f.name.value, _replyto: f.email.value })
    }).then(function (res) { return res.json(); }).then(function (d) {
      if (String(d.success) !== 'true') throw new Error('rejected');
      form.reset(); say('Thank you! Your message was sent.', 'ok');
    }).catch(function () {
      say('Could not send directly. Opening your email app instead…', 'err');
      location.href = 'mailto:' + TO + '?subject=' + encodeURIComponent('Portfolio message from ' + f.name.value) +
        '&body=' + encodeURIComponent(f.message.value + '\n\n' + f.name.value + ' (' + f.email.value + ')');
    }).finally(function () { btn.disabled = false; });
  });

  $('#yr').textContent = new Date().getFullYear();
})();
