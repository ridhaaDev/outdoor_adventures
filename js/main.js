// Outdoor Adventures — site behaviour. No dependencies.
// Each block is a no-op on pages that don't have its elements.

// ----- Mobile menu -----
(function () {
  var toggle = document.querySelector('.nav-toggle');
  var nav = document.getElementById('site-nav');
  if (!toggle || !nav) return;

  function setOpen(open) {
    nav.classList.toggle('open', open);
    toggle.setAttribute('aria-expanded', String(open));
  }

  toggle.addEventListener('click', function () {
    setOpen(!nav.classList.contains('open'));
  });
  nav.addEventListener('click', function (e) {
    if (e.target.closest('a')) setOpen(false);
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && nav.classList.contains('open')) {
      setOpen(false);
      toggle.focus();
    }
  });
  document.addEventListener('click', function (e) {
    if (!e.target.closest('.site-header')) setOpen(false);
  });
})();

// ----- Highlight the section being read in the nav -----
(function () {
  var links = document.querySelectorAll('.site-nav a[data-spy]');
  if (!links.length || !('IntersectionObserver' in window)) return;

  var byId = {};
  links.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });

  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      var link = byId[entry.target.id];
      if (!link) return;
      if (entry.isIntersecting) {
        links.forEach(function (a) { a.removeAttribute('aria-current'); });
        link.setAttribute('aria-current', 'true');
      } else {
        link.removeAttribute('aria-current');
      }
    });
  }, { rootMargin: '-35% 0px -60% 0px' });

  Object.keys(byId).forEach(function (id) {
    var section = document.getElementById(id);
    if (section) observer.observe(section);
  });
})();

// ----- Gallery: filter + lightbox -----
(function () {
  var gallery = document.getElementById('gallery');
  var box = document.getElementById('lightbox');
  if (!gallery) return;

  var items = Array.prototype.slice.call(gallery.children);
  var chips = document.querySelectorAll('.chip[data-filter]');

  chips.forEach(function (chip) {
    chip.addEventListener('click', function () {
      var filter = chip.dataset.filter;
      chips.forEach(function (c) { c.setAttribute('aria-pressed', String(c === chip)); });
      items.forEach(function (li) {
        li.hidden = filter !== 'all' && li.dataset.cat !== filter;
      });
    });
  });

  if (!box || typeof box.showModal !== 'function') return;

  var img = box.querySelector('img');
  var caption = box.querySelector('[data-caption]');
  var count = box.querySelector('[data-count]');
  var visible = [];
  var index = 0;

  function show(i) {
    index = (i + visible.length) % visible.length;
    var li = visible[index];
    var source = li.querySelector('img');
    var cap = li.querySelector('.shot-cap');
    img.src = source.getAttribute('src');
    img.alt = source.alt;
    caption.textContent = cap.lastChild.textContent;
    count.textContent = cap.querySelector('small').textContent + ' · ' + (index + 1) + ' of ' + visible.length;
  }

  gallery.addEventListener('click', function (e) {
    var shot = e.target.closest('.shot');
    if (!shot) return;
    visible = items.filter(function (li) { return !li.hidden; });
    show(visible.indexOf(shot.parentElement));
    box.showModal();
  });

  box.querySelector('[data-prev]').addEventListener('click', function () { show(index - 1); });
  box.querySelector('[data-next]').addEventListener('click', function () { show(index + 1); });
  box.querySelector('[data-close]').addEventListener('click', function () { box.close(); });
  box.addEventListener('click', function (e) {
    if (e.target === box) box.close(); // click on the backdrop
  });
  box.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') show(index - 1);
    if (e.key === 'ArrowRight') show(index + 1);
  });
  box.addEventListener('close', function () {
    var shot = visible[index] && visible[index].querySelector('.shot');
    if (shot) shot.focus();
  });
})();

// ----- Contact form validation -----
(function () {
  var form = document.getElementById('contact-form');
  var success = document.getElementById('contact-success');
  if (!form || !success) return;

  var fields = Array.prototype.slice.call(form.querySelectorAll('[required]'));
  var labels = { name: 'your first name', surname: 'your surname', email: 'your email address', comments: 'a message' };

  function message(field) {
    var v = field.validity;
    var value = field.value.trim();
    if (v.valueMissing || !value) return 'Please enter ' + labels[field.id] + '.';
    if (v.typeMismatch) return 'That doesn\'t look like an email address — check for a typo.';
    // Checked by hand: the browser's tooShort only fires for typed input.
    if (field.minLength > 0 && value.length < field.minLength) {
      return 'Tell us a little more (at least ' + field.minLength + ' characters).';
    }
    return v.valid ? '' : field.validationMessage;
  }

  function check(field) {
    var text = message(field);
    document.getElementById(field.id + '-error').textContent = text;
    if (text) field.setAttribute('aria-invalid', 'true');
    else field.removeAttribute('aria-invalid');
    return !text;
  }

  fields.forEach(function (field) {
    field.addEventListener('blur', function () {
      if (field.value || field.hasAttribute('aria-invalid')) check(field);
    });
    field.addEventListener('input', function () {
      if (field.hasAttribute('aria-invalid')) check(field);
    });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var invalid = fields.filter(function (field) { return !check(field); });
    if (invalid.length) {
      invalid[0].focus();
      return;
    }
    success.querySelector('[data-name]').textContent = ', ' + form.elements.name.value.trim();
    form.hidden = true;
    success.hidden = false;
    success.focus();
  });

  document.getElementById('contact-again').addEventListener('click', function () {
    form.reset();
    success.hidden = true;
    form.hidden = false;
    form.elements.name.focus();
  });
})();
