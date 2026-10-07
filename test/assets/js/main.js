/* Danaco Group — interakcje serwisu */
(function () {
  'use strict';

  // Włącz animacje reveal dopiero gdy JS działa (fallback: bez JS treść zawsze widoczna)
  document.documentElement.classList.add('js');

  // Rok w stopce
  document.querySelectorAll('[data-year]').forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  // Cień nagłówka po scrollu
  var header = document.querySelector('.site-header');
  if (header) {
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 8); };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  // Menu mobilne — z focus trap i obsługą Escape
  var toggle = document.querySelector('.nav__toggle');
  var menu = document.querySelector('.nav__menu');
  var lastFocused = null;

  function getFocusable(container) {
    return container.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );
  }

  function closeMenu() {
    if (!menu || !menu.classList.contains('is-open')) return;
    menu.classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onMenuKeydown);
    if (lastFocused && typeof lastFocused.focus === 'function') {
      lastFocused.focus();
    }
  }

  function openMenu() {
    if (!menu) return;
    lastFocused = document.activeElement;
    menu.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', onMenuKeydown);
    var focusable = getFocusable(menu);
    if (focusable.length) focusable[0].focus();
  }

  function onMenuKeydown(e) {
    if (e.key === 'Escape' || e.key === 'Esc') {
      e.preventDefault();
      closeMenu();
      return;
    }
    if (e.key !== 'Tab') return;
    var focusable = getFocusable(menu);
    if (!focusable.length) return;
    var first = focusable[0];
    var last = focusable[focusable.length - 1];
    if (e.shiftKey && document.activeElement === first) {
      e.preventDefault();
      last.focus();
    } else if (!e.shiftKey && document.activeElement === last) {
      e.preventDefault();
      first.focus();
    }
  }

  if (toggle && menu) {
    toggle.addEventListener('click', function () {
      if (menu.classList.contains('is-open')) closeMenu();
      else openMenu();
    });
    menu.querySelectorAll('a').forEach(function (a) {
      a.addEventListener('click', closeMenu);
    });
  }

  // Rozwinięcia menu — aria-expanded odzwierciedla stan otwarcia (otwiera CSS :hover/:focus-within)
  document.querySelectorAll('.nav__item').forEach(function (item) {
    var link = item.querySelector('.nav__link[aria-haspopup]');
    if (!link || !item.querySelector('.nav__dd')) return;
    var set = function (on) { link.setAttribute('aria-expanded', on ? 'true' : 'false'); };
    item.addEventListener('mouseenter', function () { set(true); });
    item.addEventListener('mouseleave', function () { set(false); });
    item.addEventListener('focusin', function () { set(true); });
    item.addEventListener('focusout', function (e) { if (!item.contains(e.relatedTarget)) set(false); });
  });

  // Temat z adresu (np. kariera → kontakt.html?temat=rekrutacja) ustawia wybór w formularzu
  (function () {
    var topic = document.getElementById('c-topic');
    if (!topic || !window.URLSearchParams) return;
    var want = (new URLSearchParams(window.location.search).get('temat') || '').toLowerCase();
    if (!want) return;
    Array.prototype.some.call(topic.options, function (o) {
      if (o.text.toLowerCase().indexOf(want) === 0) { topic.value = o.value; return true; }
      return false;
    });
  })();

  // Reveal przy przewijaniu (z poszanowaniem reduced-motion)
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var items = document.querySelectorAll('.reveal');
  if (reduce || !('IntersectionObserver' in window)) {
    items.forEach(function (el) { el.classList.add('is-visible'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (e) {
        if (e.isIntersecting) { e.target.classList.add('is-visible'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function (el) { io.observe(el); });
  }

  // Formularze demonstracyjne (bez backendu) — wyraźny komunikat dla użytkownika
  document.querySelectorAll('form[data-demo]').forEach(function (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var note = form.querySelector('[data-form-note]');
      if (note) {
        note.hidden = false;
        if (typeof note.focus === 'function') note.focus();
      }
      form.reset();
    });
  });

  // Walidacja formularza z komunikatami w treści (aria-invalid + aria-describedby)
  function fieldMessage(el) {
    if (el.type === 'checkbox') return el.checked ? '' : 'Zgoda jest wymagana, aby wysłać wiadomość.';
    if (el.validity.valueMissing) return 'To pole jest wymagane.';
    if (el.validity.typeMismatch && el.type === 'email') return 'Podaj poprawny adres e-mail, np. imie@firma.pl.';
    return el.validity.valid ? '' : 'Sprawdź wartość tego pola.';
  }
  function setError(el, msg) {
    var wrap = el.closest('.field') || el.parentNode;
    var id = (el.id || el.name || 'pole').replace(/\W+/g, '-') + '-blad';
    var err = document.getElementById(id);
    if (msg) {
      if (!err) { err = document.createElement('p'); err.id = id; err.className = 'field__error'; wrap.appendChild(err); }
      err.textContent = msg;
      el.setAttribute('aria-invalid', 'true');
      el.setAttribute('aria-describedby', id);
    } else {
      if (err) err.parentNode.removeChild(err);
      el.removeAttribute('aria-invalid');
      el.removeAttribute('aria-describedby');
    }
  }
  function validate(form) {
    var first = null;
    form.querySelectorAll('input:not([type="hidden"]):not([name="_gotcha"]), select, textarea').forEach(function (el) {
      if (!el.required) return;
      var msg = fieldMessage(el);
      setError(el, msg);
      if (msg && !first) first = el;
    });
    if (first) { first.focus(); return false; }
    return true;
  }
  document.querySelectorAll('form[data-formspree]').forEach(function (form) {
    form.querySelectorAll('input, select, textarea').forEach(function (el) {
      el.addEventListener('input', function () { if (el.getAttribute('aria-invalid')) setError(el, fieldMessage(el)); });
      el.addEventListener('change', function () { if (el.getAttribute('aria-invalid')) setError(el, fieldMessage(el)); });
    });
  });

  // Formularze Formspree — wysyłka AJAX (bez przeładowania); fallback: zwykły POST gdy brak JS/fetch
  document.querySelectorAll('form[data-formspree]').forEach(function (form) {
    if (!window.fetch) return; // brak fetch → przeglądarka wykona natywny POST na action
    form.setAttribute('novalidate', 'novalidate'); // walidacje przejmuje skrypt, z komunikatami w treści
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (!validate(form)) return;
      var note = form.querySelector('[data-form-note]');
      var btn = form.querySelector('[type="submit"]');
      var btnHtml = btn ? btn.innerHTML : null;
      if (btn) { btn.disabled = true; btn.setAttribute('aria-busy', 'true'); btn.textContent = 'Wysyłanie…'; }
      function restore() {
        if (btn) { btn.disabled = false; btn.removeAttribute('aria-busy'); if (btnHtml !== null) btn.innerHTML = btnHtml; }
      }
      fetch(form.action, {
        method: 'POST',
        body: new FormData(form),
        headers: { 'Accept': 'application/json' }
      }).then(function (res) {
        if (res.ok) {
          if (note) {
            note.hidden = false;
            note.style.color = 'var(--state-success)';
            note.textContent = 'Dziękujemy — wiadomość została wysłana. Odpowiemy najszybciej, jak to możliwe.';
            if (typeof note.focus === 'function') note.focus();
          }
          form.reset();
          restore();
        } else {
          res.json().then(function (data) {
            var msg = (data && data.errors) ? data.errors.map(function (x) { return x.message; }).join(' ') : 'Nie udało się wysłać wiadomości. Spróbuj ponownie lub napisz na biuro@danaco-group.pl.';
            if (note) { note.hidden = false; note.style.color = 'var(--state-danger, #b00020)'; note.textContent = msg; if (typeof note.focus === 'function') note.focus(); }
            restore();
          }).catch(function () {
            if (note) { note.hidden = false; note.style.color = 'var(--state-danger, #b00020)'; note.textContent = 'Nie udało się wysłać wiadomości. Spróbuj ponownie później.'; }
            restore();
          });
        }
      }).catch(function () {
        if (note) { note.hidden = false; note.style.color = 'var(--state-danger, #b00020)'; note.textContent = 'Błąd połączenia. Sprawdź internet i spróbuj ponownie.'; if (typeof note.focus === 'function') note.focus(); }
        restore();
      });
    });
  });

  // Accordion z obrazem
  document.querySelectorAll('[data-acc]').forEach(function (acc) {
    var items = acc.querySelectorAll('.acc-item');
    var media = acc.querySelectorAll('.acc-media [data-img]');
    function openItem(item) {
      items.forEach(function (it) {
        var panel = it.querySelector('.acc-panel');
        var head = it.querySelector('.acc-head');
        var on = it === item;
        it.classList.toggle('is-open', on);
        head.setAttribute('aria-expanded', on ? 'true' : 'false');
        panel.style.maxHeight = on ? (panel.scrollHeight + 'px') : '0px';
      });
      if (!item) return;
      var img = item.getAttribute('data-img');
      if (img && media.length) {
        media.forEach(function (m) { m.classList.toggle('is-active', m.getAttribute('data-img') === img); });
      }
    }
    items.forEach(function (it) {
      it.querySelector('.acc-head').addEventListener('click', function () {
        openItem(it.classList.contains('is-open') ? null : it);
      });
    });
    if (items[0]) openItem(items[0]);
    window.addEventListener('resize', function () {
      var open = acc.querySelector('.acc-item.is-open .acc-panel');
      if (open) open.style.maxHeight = open.scrollHeight + 'px';
    });
  });

  // Oś czasu — zakładki
  document.querySelectorAll('[data-timeline]').forEach(function (tl) {
    var tabs = tl.querySelectorAll('.tl-tab');
    var panels = tl.querySelectorAll('.tl-panel');
    tabs.forEach(function (tab, i) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.classList.remove('is-active'); t.setAttribute('aria-selected', 'false'); });
        panels.forEach(function (p) { p.classList.remove('is-active'); });
        tab.classList.add('is-active'); tab.setAttribute('aria-selected', 'true');
        if (panels[i]) panels[i].classList.add('is-active');
      });
    });
  });
})();
