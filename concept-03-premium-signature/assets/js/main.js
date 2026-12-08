/* Win Clean Property Management, concept 03 V2 (Premium Signature).
   Header state, mobile menu, section marker, reveal on scroll, photo unveil, drawn lines, hero drift, mobile bar,
   the quotation wizard (steps, validation, review, draft, success, print) and the office video.
   No dependency. Works on file://. Nothing is sent anywhere. */
(function () {
  'use strict';

  var root = document.documentElement;
  var motion = root.classList.contains('motion');
  var reduceQuery = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  var header = document.getElementById('site-header');
  var nav = document.getElementById('site-nav');
  var toggle = document.getElementById('menu-toggle');
  var toggleLabel = toggle ? toggle.querySelector('[data-menu-label]') : null;
  var desktop = window.matchMedia('(min-width: 1280px)');
  var menuOpen = false;
  var ticking = false;

  function slice(list) { return Array.prototype.slice.call(list); }
  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $$(sel, ctx) { return slice((ctx || document).querySelectorAll(sel)); }

  /* ----- Header: tightens after scrolling ----- */
  function syncHeader() { header.classList.toggle('is-tight', (window.pageYOffset || 0) > 24); }

  /* ----- Section marker in the navigation ----- */
  var spyLinks = $$('.site-nav__list a[href^="#"]');
  var spySections = spyLinks.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  function syncSpy() {
    var line = window.innerHeight * 0.38;
    var current = -1;
    spySections.forEach(function (s, i) { if (s && s.getBoundingClientRect().top <= line) { current = i; } });
    spyLinks.forEach(function (a, i) { if (i === current) { a.setAttribute('aria-current', 'location'); } else { a.removeAttribute('aria-current'); } });
  }

  /* ----- Hero photograph drifts a few pixels slower than the page ----- */
  var heroShift = $('.hero__shift');
  function syncHero() {
    if (!motion || !heroShift) { return; }
    var shift = Math.max(0, Math.min(22, (window.pageYOffset || 0) * 0.05));
    heroShift.style.transform = 'translate3d(0,' + shift.toFixed(1) + 'px,0)';
  }

  window.addEventListener('scroll', function () {
    if (ticking) { return; }
    ticking = true;
    window.requestAnimationFrame(function () { syncHeader(); syncSpy(); syncHero(); ticking = false; });
  }, { passive: true });
  syncHeader();
  syncSpy();

  function scrollToEl(target, offset) {
    var margin = offset !== undefined ? offset : (parseFloat(window.getComputedStyle(target).scrollMarginTop) || 0);
    var top = target.getBoundingClientRect().top + (window.pageYOffset || 0) - margin;
    window.scrollTo({ top: Math.max(0, Math.round(top)), behavior: motion ? 'smooth' : 'auto' });
  }

  /* ----- Smooth scrolling to anchors, with the sticky header offset ----- */
  document.addEventListener('click', function (e) {
    var link = e.target.closest ? e.target.closest('a[href^="#"]') : null;
    if (!link || e.defaultPrevented || e.button > 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) { return; }
    var id = link.getAttribute('href').slice(1);
    var target = id ? document.getElementById(id) : null;
    if (!target) { return; }
    e.preventDefault();
    var quick = link.getAttribute('data-quick');
    if (quick && wizard) { wizard.pick(quick, link); }
    if (id === 'top') { window.scrollTo({ top: 0, behavior: motion ? 'smooth' : 'auto' }); } else { scrollToEl(target); }
    if (window.history && window.history.replaceState) { try { window.history.replaceState(null, '', '#' + id); } catch (err) { /* file:// may refuse */ } }
    if (id !== 'top') {
      var focusEl = quick && wizard ? wizard.heading(1) : target;
      if (!focusEl.hasAttribute('tabindex')) { focusEl.setAttribute('tabindex', '-1'); }
      try { focusEl.focus({ preventScroll: true }); } catch (err2) { /* older browsers */ }
    }
  });

  /* ----- Mobile menu ----- */
  function setMenu(open) {
    menuOpen = open;
    nav.classList.toggle('is-open', open);
    root.classList.toggle('menu-open', open);
    toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (toggleLabel) { toggleLabel.textContent = open ? toggleLabel.getAttribute('data-close') : toggleLabel.getAttribute('data-open'); }
    syncBar();
  }
  if (toggle && nav) {
    toggle.addEventListener('click', function () { setMenu(!menuOpen); });
    nav.addEventListener('click', function (e) {
      var link = e.target.closest ? e.target.closest('a[href]') : null;
      if (link && menuOpen) { setMenu(false); }
    });
    document.addEventListener('keydown', function (e) {
      if (!menuOpen) { return; }
      if (e.key === 'Escape' || e.key === 'Esc') { setMenu(false); toggle.focus(); return; }
      if (e.key === 'Tab') {
        var items = [toggle].concat($$('a[href]', nav).filter(function (el) { return el.offsetParent !== null; }));
        var first = items[0];
        var last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });
    document.addEventListener('click', function (e) { if (menuOpen && !header.contains(e.target)) { setMenu(false); } });
    var onDesktop = function () { if (desktop.matches && menuOpen) { setMenu(false); } };
    if (desktop.addEventListener) { desktop.addEventListener('change', onDesktop); } else if (desktop.addListener) { desktop.addListener(onDesktop); }
  }

  /* ----- Reveal on scroll, photo unveil and drawn lines ----- */
  $$('[data-stagger]').forEach(function (group) {
    var step = parseInt(group.getAttribute('data-stagger'), 10) || 90;
    slice(group.children).forEach(function (item, i) {
      var targets = $$('[data-reveal], .unveil', item);
      if (item.hasAttribute('data-reveal') || item.classList.contains('unveil')) { targets.push(item); }
      targets.forEach(function (el) { el.style.setProperty('--ps-delay', (i * step) + 'ms'); });
    });
  });

  function show(el) {
    el.classList.add('is-in');
    if (el.classList.contains('unveil')) { window.setTimeout(function () { el.classList.add('is-done'); }, 2000); }
  }
  function showWhenReady(el) {
    var img = el.classList.contains('unveil') ? el.querySelector('img') : null;
    if (!img || (img.complete && img.naturalWidth > 0)) { show(el); return; }
    var done = false;
    var go = function () { if (!done) { done = true; show(el); } };
    img.addEventListener('load', go);
    img.addEventListener('error', go);
    window.setTimeout(go, 1200);
  }
  var watched = $$('[data-reveal], .unveil, .sec-rule, [data-line], .hw__track');
  if (motion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) { io.unobserve(entry.target); showWhenReady(entry.target); } });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.04 });
    watched.forEach(function (el) { io.observe(el); });
  } else {
    watched.forEach(function (el) { el.classList.add('is-in'); el.classList.add('is-done'); });
  }

  /* ----- Mobile quotation bar: shown once the hero buttons have left the screen, hidden at the form and below ----- */
  var bar = document.getElementById('cta-bar');
  var heroActions = $('.hero__actions');
  var quote = document.getElementById('quote');
  var barState = { pastHero: false, atForm: false };
  function syncBar() {
    if (!bar) { return; }
    var on = barState.pastHero && !barState.atForm && !menuOpen;
    bar.classList.toggle('is-on', on);
    $$('a', bar).forEach(function (a) { if (on) { a.removeAttribute('tabindex'); } else { a.setAttribute('tabindex', '-1'); } });
    bar.setAttribute('aria-hidden', on ? 'false' : 'true');
  }
  if (bar && heroActions && quote && 'IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { barState.pastHero = !entry.isIntersecting && entry.boundingClientRect.top < 0; syncBar(); });
    }, { threshold: 0 }).observe(heroActions);
    var checkForm = function () { barState.atForm = quote.getBoundingClientRect().top < window.innerHeight * 0.85; syncBar(); };
    window.addEventListener('scroll', function () { window.requestAnimationFrame(checkForm); }, { passive: true });
    checkForm();
  }
  syncBar();

  /* =====================================================================
     Quotation wizard
     Without JavaScript the three steps show as one long form with a send button.
     ===================================================================== */
  var wizard = null;
  var form = document.getElementById('quote-form');
  if (form) { wizard = setupWizard(form); }

  function setupWizard(form) {
    var lang = form.getAttribute('data-lang') || 'en';
    var storeKey = 'wcpm-quote-' + lang;
    var msg = {
      required: form.getAttribute('data-msg-required'),
      email: form.getAttribute('data-msg-email'),
      phone: form.getAttribute('data-msg-phone'),
      number: form.getAttribute('data-msg-number'),
      empty: form.getAttribute('data-msg-empty'),
      step: form.getAttribute('data-word-step'),
      of: form.getAttribute('data-word-of')
    };
    var steps = $$('.wz__step', form);
    var total = steps.length;
    var rail = $$('.wz__rail li', form);
    var count = $('[data-count-step]', form);
    var fill = $('.wz__bar-fill', form);
    var live = document.getElementById('wz-live');
    var btnBack = $('[data-back]', form);
    var btnNext = $('[data-next]', form);
    var btnSend = $('[data-send]', form);
    var review = document.getElementById('wz-review');
    var draftNote = document.getElementById('wz-draft');
    var success = document.getElementById('wz-success');
    var sheet = document.getElementById('print-sheet');
    var current = 1;
    var emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    form.noValidate = true;
    /* Phones: Back / Next stick to the bottom of the screen only while the visitor is inside the form */
    var wzBox = form.closest('.wz');
    var syncStick = function () {
      var r = form.getBoundingClientRect();
      wzBox.classList.toggle('is-stick', r.top < window.innerHeight * 0.7 && r.bottom > window.innerHeight);
    };
    window.addEventListener('scroll', function () { window.requestAnimationFrame(syncStick); }, { passive: true });
    window.addEventListener('resize', syncStick);
    root.classList.add('wz-on');
    $$('[data-js-only]', form).forEach(function (el) { if (!el.classList.contains('wz__step')) { el.hidden = false; } });

    /* --- Storage (wrapped: private modes and file:// may refuse) --- */
    function store(data) { try { window.localStorage.setItem(storeKey, JSON.stringify(data)); } catch (e) { /* ignore */ } }
    function load() { try { return JSON.parse(window.localStorage.getItem(storeKey) || 'null'); } catch (e) { return null; } }
    function forget() { try { window.localStorage.removeItem(storeKey); } catch (e) { /* ignore */ } }

    function collect() {
      var v = {};
      slice(form.elements).forEach(function (el) {
        if (!el.name) { return; }
        if (el.type === 'radio') { if (el.checked) { v[el.name] = el.value; } }
        else if (el.type === 'checkbox') { v[el.name] = v[el.name] || []; if (el.checked) { v[el.name].push(el.value); } }
        else { v[el.name] = el.value; }
      });
      return v;
    }
    function hasContent(v) {
      return Object.keys(v || {}).some(function (k) { var x = v[k]; return Array.isArray(x) ? x.length > 0 : String(x || '').trim() !== ''; });
    }
    function save() { var v = collect(); if (hasContent(v)) { store({ step: current, v: v }); } else { forget(); } }
    function apply(v) {
      slice(form.elements).forEach(function (el) {
        if (!el.name || !(el.name in v)) { return; }
        var x = v[el.name];
        if (el.type === 'radio') { el.checked = el.value === x; }
        else if (el.type === 'checkbox') { el.checked = Array.isArray(x) && x.indexOf(el.value) > -1; }
        else { el.value = x; }
      });
    }

    /* --- Errors --- */
    function errorEl(id) { return document.getElementById(id + '-error'); }
    function setError(target, el, text, inputs) {
      el.textContent = text; el.hidden = false;
      target.setAttribute('aria-invalid', 'true');
      (inputs || [target]).forEach(function (i) { i.setAttribute('aria-invalid', 'true'); i.setAttribute('aria-describedby', el.id); });
    }
    function clearError(target, el, inputs) {
      if (!el) { return; }
      el.textContent = ''; el.hidden = true;
      target.removeAttribute('aria-invalid');
      (inputs || [target]).forEach(function (i) { i.removeAttribute('aria-invalid'); i.removeAttribute('aria-describedby'); });
    }
    function checkInput(input) {
      var el = errorEl(input.id);
      if (!el) { return null; }
      var value = (input.value || '').trim();
      var text = '';
      if (input.required && !value) { text = msg.required; }
      else if (value && input.type === 'email' && !emailPattern.test(value)) { text = msg.email; }
      else if (value && input.type === 'tel' && (!/^[+\d\s().-]+$/.test(value) || value.replace(/\D/g, '').length < 8)) { text = msg.phone; }
      else if (value && input.hasAttribute('data-number') && !/^\d+([.,]\d+)?$/.test(value.replace(/\s/g, ''))) { text = msg.number; }
      if (text) { setError(input, el, text); } else { clearError(input, el); }
      return text ? input : null;
    }
    function checkGroup(group) {
      var inputs = $$('input', group);
      var ok = inputs.some(function (i) { return i.checked; });
      var el = errorEl(group.id);
      if (ok) { clearError(group, el, inputs); } else { setError(group, el, group.getAttribute('data-msg'), inputs); }
      return ok ? null : inputs[0];
    }
    function validate(n) {
      var step = steps[n - 1];
      var first = null;
      $$('fieldset[data-required], input[required]:not([type="radio"]):not([type="checkbox"]), input[data-number], textarea[required]', step).forEach(function (el) {
        var bad = el.tagName === 'FIELDSET' ? checkGroup(el) : checkInput(el);
        if (bad && !first) { first = bad; }
      });
      return first;
    }
    /* Live re-check once a field has shown an error */
    form.addEventListener('input', function (e) {
      var t = e.target;
      if (t.getAttribute('aria-invalid') === 'true') {
        var group = t.closest('fieldset[data-required]');
        if (group) { checkGroup(group); } else { checkInput(t); }
      }
      save();
    });
    form.addEventListener('change', function (e) {
      var group = e.target.closest('fieldset[data-required]');
      if (group && group.getAttribute('aria-invalid') === 'true') { checkGroup(group); }
      save();
    });
    $$('input[type="email"], input[type="tel"], input[data-number]', form).forEach(function (input) {
      input.addEventListener('blur', function () { if ((input.value || '').trim()) { checkInput(input); } });
    });

    /* --- Review --- */
    function labelText(holder) {
      var lab = holder.matches('[data-label]') ? holder : $('[data-label]', holder);
      if (!lab) { return ''; }
      var c = lab.cloneNode(true);
      $$('.req, .opt', c).forEach(function (x) { x.parentNode.removeChild(x); });
      return c.textContent.replace(/\s+/g, ' ').trim();
    }
    function valueText(holder) {
      if (holder.tagName === 'FIELDSET') {
        return $$('input:checked', holder).map(function (i) {
          var t = $('.choice__text', i.closest('label'));
          return t ? t.textContent.trim() : i.value;
        }).join(', ');
      }
      var input = $('input, textarea', holder);
      return input ? (input.value || '').trim() : '';
    }
    function buildReview(withEdit) {
      var frag = document.createDocumentFragment();
      steps.slice(0, total - 1).forEach(function (step, i) {
        var g = document.createElement('div'); g.className = 'review__group';
        var head = document.createElement('div'); head.className = 'review__head';
        var title = document.createElement('h4'); title.className = 'review__title';
        var h = $('.wz__title', step).cloneNode(true);
        $$('.wz__title-num', h).forEach(function (x) { x.parentNode.removeChild(x); });
        title.textContent = h.textContent.trim();
        head.appendChild(title);
        if (withEdit) {
          var edit = document.createElement('button');
          edit.type = 'button'; edit.className = 'review__edit'; edit.setAttribute('data-goto', String(i + 1));
          edit.textContent = review.getAttribute('data-edit');
          edit.setAttribute('aria-label', review.getAttribute('data-edit') + ': ' + title.textContent);
          head.appendChild(edit);
        }
        g.appendChild(head);
        var dl = document.createElement('dl');
        $$('[data-review]', step).forEach(function (holder) {
          var row = document.createElement('div');
          var dt = document.createElement('dt'); dt.textContent = labelText(holder);
          var dd = document.createElement('dd'); var val = valueText(holder);
          dd.textContent = val || msg.empty; if (!val) { dd.className = 'is-empty'; }
          row.appendChild(dt); row.appendChild(dd); dl.appendChild(row);
        });
        g.appendChild(dl);
        frag.appendChild(g);
      });
      return frag;
    }
    review.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('[data-goto]') : null;
      if (b) { go(parseInt(b.getAttribute('data-goto'), 10), true); }
    });

    /* --- Step change --- */
    function heading(n) { return $('.wz__title', steps[n - 1]); }
    function go(n, focus) {
      current = Math.max(1, Math.min(total, n));
      steps.forEach(function (s, i) {
        var on = i === current - 1;
        s.hidden = !on;
        s.classList.remove('is-entering');
        if (on && focus && motion) { void s.offsetWidth; s.classList.add('is-entering'); }
      });
      rail.forEach(function (li, i) {
        li.classList.toggle('is-current', i === current - 1);
        li.classList.toggle('is-done', i < current - 1);
        if (i === current - 1) { li.setAttribute('aria-current', 'step'); } else { li.removeAttribute('aria-current'); }
      });
      var label = msg.step + ' ' + current + ' ' + msg.of + ' ' + total;
      if (count) { count.textContent = label; }
      if (fill) { fill.style.transform = 'scaleX(' + (current / total) + ')'; }
      btnBack.hidden = current === 1;
      btnNext.hidden = current === total;
      btnSend.hidden = current !== total;
      if (current === total) { review.innerHTML = ''; review.appendChild(buildReview(true)); }
      if (focus) {
        if (live) { live.textContent = label + ': ' + reviewTitle(current); }
        var h = heading(current);
        var top = form.getBoundingClientRect().top;
        if (top < 0 || top > window.innerHeight * 0.5) { scrollToEl(form.closest('.wz'), (header.offsetHeight || 60) + 16); }
        try { h.focus({ preventScroll: true }); } catch (err) { h.focus(); }
      }
      save();
    }
    function reviewTitle(n) {
      var h = heading(n).cloneNode(true);
      $$('.wz__title-num', h).forEach(function (x) { x.parentNode.removeChild(x); });
      return h.textContent.trim();
    }
    function next() {
      var bad = validate(current);
      if (bad) { bad.focus(); return; }
      go(current + 1, true);
    }
    btnNext.addEventListener('click', next);
    btnBack.addEventListener('click', function () { go(current - 1, true); });

    /* Enter in a single-line field moves on instead of sending early */
    form.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') { return; }
      var t = e.target;
      if (t.tagName === 'INPUT' && t.type !== 'submit' && t.type !== 'button') {
        e.preventDefault();
        if (current < total) { next(); }
      }
    });

    /* --- Send (demo) --- */
    function pad(x) { return (x < 10 ? '0' : '') + x; }
    function reference() {
      var d = new Date();
      var r = String(Math.floor(Math.random() * 10000)); while (r.length < 4) { r = '0' + r; }
      return 'WCPM-' + String(d.getFullYear()).slice(2) + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' + r;
    }
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (current !== total) { next(); return; }
      for (var n = 1; n < total; n++) { var bad = validate(n); if (bad) { go(n, true); bad.focus(); return; } }
      var ref = reference();
      $('[data-ref]', success).textContent = ref;
      $('[data-print-ref]', sheet).textContent = ref;
      var sum = $('[data-print-summary]', sheet); sum.innerHTML = ''; sum.appendChild(buildReview(false));
      form.hidden = true;
      success.hidden = false;
      forget();
      scrollToEl(success.closest('.wz'), (header.offsetHeight || 60) + 16);
      try { success.focus({ preventScroll: true }); } catch (err) { success.focus(); }
    });

    $('[data-print]', success).addEventListener('click', function () {
      sheet.hidden = false;
      root.classList.add('print-summary');
      var done = function () { root.classList.remove('print-summary'); sheet.hidden = true; window.removeEventListener('afterprint', done); };
      window.addEventListener('afterprint', done);
      window.print();
      window.setTimeout(done, 1000);
    });

    function reset() {
      form.reset();
      $$('[aria-invalid]', form).forEach(function (el) { el.removeAttribute('aria-invalid'); el.removeAttribute('aria-describedby'); });
      $$('.field__error', form).forEach(function (el) { el.hidden = true; el.textContent = ''; });
      $$('.chip.is-picked').forEach(function (c) { c.classList.remove('is-picked'); });
      forget();
      draftNote.hidden = true;
    }
    $('[data-new]', success).addEventListener('click', function () {
      reset();
      success.hidden = true;
      form.hidden = false;
      go(1, true);
    });
    $('[data-clear]', draftNote).addEventListener('click', function () { reset(); go(1, true); });

    /* --- Quick start from the hero --- */
    function pick(value, chip) {
      if (!success.hidden) { reset(); success.hidden = true; form.hidden = false; }
      var radio = $('input[name="type"][value="' + value + '"]', form);
      if (radio) { radio.checked = true; checkGroup(radio.closest('fieldset')); }
      $$('.chip').forEach(function (c) { c.classList.toggle('is-picked', c === chip); });
      go(1, false);
      if (live) { live.textContent = msg.step + ' 1 ' + msg.of + ' ' + total + ': ' + reviewTitle(1); }
    }

    /* --- Restore a draft --- */
    var saved = load();
    if (saved && saved.v && hasContent(saved.v)) {
      apply(saved.v);
      draftNote.hidden = false;
      go(Math.max(1, Math.min(total, parseInt(saved.step, 10) || 1)), false);
    } else {
      go(1, false);
    }

    return { pick: pick, heading: heading };
  }

  /* =====================================================================
     Office video: plays only while visible, never with reduced motion unless asked; always a pause button
     ===================================================================== */
  var video = document.getElementById('office-video');
  var vbtn = document.getElementById('video-toggle');
  if (video && vbtn) {
    var visit = video.closest('.visit');
    var vlabel = $('[data-video-label]', vbtn);
    var userPaused = false;
    video.removeAttribute('controls');
    var syncVideo = function () {
      var playing = !video.paused && !video.ended;
      visit.classList.toggle('is-playing', playing);
      var text = playing ? vbtn.getAttribute('data-pause') : vbtn.getAttribute('data-play');
      vbtn.setAttribute('aria-label', text);
      vlabel.textContent = text;
    };
    var tryPlay = function () { var p = video.play(); if (p && p.catch) { p.catch(function () { syncVideo(); }); } };
    video.addEventListener('play', syncVideo);
    video.addEventListener('playing', syncVideo);
    video.addEventListener('pause', syncVideo);
    vbtn.addEventListener('click', function () {
      if (video.paused) { userPaused = false; tryPlay(); } else { userPaused = true; video.pause(); }
    });
    if (!reduceQuery.matches && 'IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) { if (!userPaused) { tryPlay(); } } else if (!video.paused) { video.pause(); }
        });
      }, { threshold: 0.35 }).observe(video);
    }
    syncVideo();
  }

  /* The inline script in <head> waits for this flag before it trusts the motion classes */
  window.psReady = true;
})();
