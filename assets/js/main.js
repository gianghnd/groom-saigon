// Groom Sài Gòn — interactions
(function () {
  // Mobile menu
  var toggle = document.querySelector('.menu-toggle');
  var links = document.getElementById('nav-links');
  if (toggle && links) {
    toggle.addEventListener('click', function () {
      var open = links.classList.toggle('open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') { links.classList.remove('open'); toggle.setAttribute('aria-expanded', 'false'); }
    });
  }

  // Stylist filter by "gu"
  var buttons = document.querySelectorAll('.filters button');
  var members = document.querySelectorAll('.member');
  var empty = document.querySelector('.empty');
  buttons.forEach(function (btn) {
    btn.addEventListener('click', function () {
      var gu = btn.getAttribute('data-gu');
      buttons.forEach(function (b) { b.setAttribute('aria-pressed', b === btn ? 'true' : 'false'); });
      var shown = 0;
      members.forEach(function (m) {
        var ok = gu === 'all' || (' ' + m.getAttribute('data-gu') + ' ').indexOf(' ' + gu + ' ') > -1;
        m.hidden = !ok; if (ok) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    });
  });

  // "Book with X" links preselect the stylist
  document.querySelectorAll('[data-book-stylist]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = document.getElementById('b-stylist');
      if (sel) sel.value = a.getAttribute('data-book-stylist');
    });
  });

  // Combo buttons preselect the service
  document.querySelectorAll('[data-book-service]').forEach(function (a) {
    a.addEventListener('click', function () {
      var sel = document.getElementById('b-service'); if (!sel) return;
      var want = a.getAttribute('data-book-service');
      for (var i = 0; i < sel.options.length; i++) { if (sel.options[i].text.indexOf(want) > -1) { sel.selectedIndex = i; break; } }
    });
  });

  // Booking form: sends to Formspree once FORM_ID is set (see README)
  var form = document.getElementById('booking-form');
  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var msg = form.querySelector('.form-msg');
      var t = form.dataset;
      if (form.action.indexOf('YOUR_FORM_ID') > -1) {
        msg.textContent = t.msgSetup; msg.className = 'form-msg full'; return;
      }
      var btn = form.querySelector('button[type="submit"]');
      btn.disabled = true;
      fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } })
        .then(function (r) {
          if (r.ok) { form.reset(); msg.textContent = t.msgOk; msg.className = 'form-msg full ok'; }
          else { msg.textContent = t.msgErr; msg.className = 'form-msg full'; }
        })
        .catch(function () { msg.textContent = t.msgErr; msg.className = 'form-msg full'; })
        .then(function () { btn.disabled = false; });
    });
  }

  // Highlight the menu item for the section in view
  var navLinks = document.querySelectorAll('.nav-links a[href^="#"]');
  if ('IntersectionObserver' in window && navLinks.length) {
    var map = {};
    navLinks.forEach(function (a) { var el = document.querySelector(a.getAttribute('href')); if (el) map[el.id] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting && map[en.target.id]) {
          navLinks.forEach(function (a) { a.classList.remove('active'); a.removeAttribute('aria-current'); });
          map[en.target.id].classList.add('active'); map[en.target.id].setAttribute('aria-current', 'true');
        }
      });
    }, { rootMargin: '-35% 0px -60% 0px' });
    Object.keys(map).forEach(function (id) { spy.observe(document.getElementById(id)); });
  }

  // Floating "Book" button: hide while the hero buttons or the booking form are on screen
  var fab = document.querySelector('.fab');
  if (fab && 'IntersectionObserver' in window) {
    var seen = new Set();
    fab.classList.add('is-hidden');
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) seen.add(en.target); else seen.delete(en.target); });
      fab.classList.toggle('is-hidden', seen.size > 0);
    });
    ['.hero .actions', '#book'].forEach(function (sel) { var el = document.querySelector(sel); if (el) io.observe(el); });
  }

  var y = document.getElementById('year');
  if (y) y.textContent = new Date().getFullYear();
})();
