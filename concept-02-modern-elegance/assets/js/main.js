/* Win Clean Property Management, Concept 02 V2: Modern Elegance.
   Progressive enhancement only: the page and the form are complete without this file. */
(function () {
  'use strict';
  var d = document;
  var root = d.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  function all(sel, ctx) { return Array.prototype.slice.call((ctx || d).querySelectorAll(sel)); }
  function behavior() { return reduce ? 'auto' : 'smooth'; }
  var I = {};
  try { I = JSON.parse(d.getElementById('wiz-i18n').textContent); } catch (e) { I = {}; }
  var lang = I.lang || root.lang || 'en';

  /* ----- Header: tightens after scrolling ----- */
  var header = d.querySelector('.site-header');
  var ticking = false;
  function onScroll() {
    if (ticking) { return; }
    ticking = true;
    window.requestAnimationFrame(function () {
      header.classList.toggle('is-scrolled', window.scrollY > 16);
      ticking = false;
    });
  }
  if (header) { window.addEventListener('scroll', onScroll, { passive: true }); onScroll(); }

  /* ----- Mobile menu ----- */
  var menuBtn = d.querySelector('.menu-btn');
  var panel = d.getElementById('site-menu');
  var menuLabel = menuBtn ? menuBtn.querySelector('.sr-only') : null;
  var desktop = window.matchMedia('(min-width: 1200px)');
  function setMenu(open, returnFocus) {
    if (!menuBtn || !header) { return; }
    header.classList.toggle('is-open', open);
    root.classList.toggle('menu-open', open);
    menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
    if (menuLabel) { menuLabel.textContent = open ? menuBtn.getAttribute('data-close') : menuBtn.getAttribute('data-open'); }
    if (!open && returnFocus) { menuBtn.focus(); }
  }
  if (menuBtn && panel) {
    menuBtn.addEventListener('click', function () { setMenu(menuBtn.getAttribute('aria-expanded') !== 'true', false); });
    panel.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) { setMenu(false, false); } });
    d.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menuBtn.getAttribute('aria-expanded') === 'true') { setMenu(false, true); }
    });
    var onDesktop = function (e) { if (e.matches) { setMenu(false, false); } };
    if (desktop.addEventListener) { desktop.addEventListener('change', onDesktop); } else if (desktop.addListener) { desktop.addListener(onDesktop); }
  }

  /* ----- Reveal on scroll, staggered inside groups; images settle inside their frame ----- */
  all('[data-stagger]').forEach(function (group) {
    all('.reveal', group).forEach(function (el, i) { el.style.setProperty('--i', String(i)); });
  });
  var targets = all('.reveal, .frame.settle');
  function show(el) { el.classList.add('is-in'); }
  if (reduce || !('IntersectionObserver' in window)) {
    targets.forEach(show);
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) { show(entry.target); io.unobserve(entry.target); }
      });
    }, { rootMargin: '0px 0px -6% 0px', threshold: 0.08 });
    targets.forEach(function (el) { io.observe(el); });
    window.addEventListener('load', function () {
      window.setTimeout(function () {
        targets.forEach(function (el) {
          var r = el.getBoundingClientRect();
          if (r.top < window.innerHeight && r.bottom > 0) { show(el); }
        });
      }, 600);
    });
  }

  /* ----- Current section in the navigation ----- */
  var navLinks = all('.nav a[href^="#"]');
  if (navLinks.length && 'IntersectionObserver' in window) {
    var byId = {};
    navLinks.forEach(function (a) { byId[a.getAttribute('href').slice(1)] = a; });
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        navLinks.forEach(function (a) { a.classList.remove('is-active'); });
        var link = byId[entry.target.id];
        if (link) { link.classList.add('is-active'); }
      });
    }, { rootMargin: '-45% 0px -50% 0px', threshold: 0 });
    all('main section[id]').forEach(function (s) { spy.observe(s); });
  }

  /* ----- Services: the sticky frame shows the photo of the service in view ----- */
  var svcRows = all('.svc[data-i]');
  var stageFigs = all('.svc-stage__fig');
  var stageDots = all('.svc-stage__dots li');
  function setService(i) {
    svcRows.forEach(function (r) { r.classList.toggle('is-active', r.getAttribute('data-i') === String(i)); });
    stageFigs.forEach(function (f) { f.classList.toggle('is-active', f.getAttribute('data-i') === String(i)); });
    stageDots.forEach(function (dot, n) { dot.classList.toggle('is-active', n === i); });
  }
  if (svcRows.length && 'IntersectionObserver' in window) {
    var svcIo = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) { if (entry.isIntersecting) { setService(+entry.target.getAttribute('data-i')); } });
    }, { rootMargin: '-42% 0px -48% 0px', threshold: 0 });
    svcRows.forEach(function (r) {
      svcIo.observe(r);
      r.addEventListener('mouseenter', function () { setService(+r.getAttribute('data-i')); });
    });
  }

  /* ----- Mobile action bar: shown once the hero buttons are out of view, hidden near the form ----- */
  var bar = d.querySelector('.mbar');
  var heroActions = d.querySelector('.hero__actions');
  var quote = d.getElementById('quote');
  var footer = d.querySelector('.site-footer');
  if (bar && heroActions && 'IntersectionObserver' in window) {
    var state = { hero: true, quote: false, footer: false };
    var syncBar = function () { bar.classList.toggle('is-on', !state.hero && !state.quote && !state.footer); };
    var watch = function (el, key, margin) {
      if (!el) { return; }
      new IntersectionObserver(function (entries) {
        state[key] = entries[entries.length - 1].isIntersecting;
        syncBar();
      }, { rootMargin: margin || '0px', threshold: 0 }).observe(el);
    };
    watch(heroActions, 'hero', '200px 0px 0px 0px');
    watch(quote, 'quote', '0px');
    watch(footer, 'footer');
  }

  /* ----- Office video: plays only while visible, always with a pause button ----- */
  all('[data-video]').forEach(function (box) {
    var v = box.querySelector('video');
    var btn = box.querySelector('.video__btn');
    if (!v || !btn) { return; }
    v.removeAttribute('controls');
    btn.hidden = false;
    var label = btn.querySelector('span');
    var userPaused = reduce;
    var visible = false;
    function sync() {
      var paused = v.paused;
      btn.classList.toggle('is-paused', paused);
      label.textContent = paused ? btn.getAttribute('data-label-play') : btn.getAttribute('data-label-pause');
    }
    function tryPlay() {
      var p = v.play();
      if (p && p.catch) { p.catch(function () { sync(); }); }
    }
    v.addEventListener('play', sync);
    v.addEventListener('pause', sync);
    btn.addEventListener('click', function () {
      if (v.paused) { userPaused = false; tryPlay(); } else { userPaused = true; v.pause(); }
    });
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (entries) {
        visible = entries[entries.length - 1].isIntersecting;
        if (visible && !userPaused) { tryPlay(); } else if (!visible && !v.paused) { v.pause(); }
      }, { threshold: 0.35 }).observe(box);
    }
    sync();
  });

  /* ----- Quotation wizard ----- */
  var form = d.getElementById('quote-form');
  if (!form) { return; }
  var steps = all('.wiz__step', form);
  var total = steps.length;
  var success = d.getElementById('quote-success');
  var count = d.getElementById('wiz-count');
  var live = d.getElementById('wiz-live');
  var dots = all('.wiz__steps li', form);
  var barFill = form.querySelector('.wiz__bar span');
  var btnBack = form.querySelector('[data-back]');
  var btnNext = form.querySelector('[data-next]');
  var btnSend = form.querySelector('[data-send]');
  var draftNote = d.getElementById('wiz-draft');
  var reviewBox = d.getElementById('wiz-review');
  var KEY = 'wcpm-quote-' + lang;
  /* Back / Next stick to the bottom of the screen on phones only while the form is on screen. */
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      form.classList.toggle('nav-stick', entries[entries.length - 1].isIntersecting);
    }, { threshold: 0 }).observe(form);
  }
  var current = 1;
  var busy = false;
  var emailRe = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

  var store = {
    get: function () { try { return JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } },
    set: function (v) { try { window.localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) { /* storage not available */ } },
    clear: function () { try { window.localStorage.removeItem(KEY); } catch (e) { /* storage not available */ } }
  };

  function stepName(n) { return I['w' + n] || ''; }
  function stepText(n) { return I.step + ' ' + n + ' ' + I.of + ' ' + total; }

  function updateChrome() {
    count.textContent = stepText(current) + ' · ' + stepName(current);
    dots.forEach(function (li, n) {
      li.classList.toggle('is-current', n + 1 === current);
      li.classList.toggle('is-done', n + 1 < current);
      if (n + 1 === current) { li.setAttribute('aria-current', 'step'); } else { li.removeAttribute('aria-current'); }
    });
    if (barFill) { barFill.style.setProperty('--p', String(current / total)); }
    btnBack.hidden = current === 1;
    btnNext.hidden = current === total;
    btnSend.hidden = current !== total;
  }

  function showStep(n, opts) {
    opts = opts || {};
    var dir = n >= current ? 'next' : 'prev';
    var from = steps[current - 1];
    var to = steps[n - 1];
    if (n === total) { buildReview(); }
    var finish = function () {
      steps.forEach(function (s) { s.classList.remove('is-active', 'is-in-next', 'is-in-prev', 'is-out-next', 'is-out-prev'); });
      to.classList.add('is-active');
      if (!reduce && from !== to) { to.classList.add('is-in-' + dir); }
      current = n;
      updateChrome();
      saveDraft();
      busy = false;
      if (live) { live.textContent = stepText(n) + ': ' + stepName(n); }
      if (opts.focus !== false) {
        var target = opts.focusEl || to.querySelector('.wiz__title');
        if (target) { target.focus({ preventScroll: true }); }
        var card = form.closest('.wiz-card') || form;
        var top = card.getBoundingClientRect().top;
        if (top < 0 || top > window.innerHeight * 0.6) {
          var y = window.scrollY + top - (header ? header.offsetHeight : 0) - 16;
          window.scrollTo({ top: y, behavior: behavior() });
        }
      }
    };
    if (from === to || reduce) { finish(); return; }
    busy = true;
    from.classList.add('is-out-' + dir);
    window.setTimeout(finish, 190);
  }

  /* Validation */
  function setError(target, id, text) {
    var el = d.getElementById(id + '-error');
    if (!el) { return; }
    if (text) {
      el.textContent = text;
      el.hidden = false;
      target.setAttribute('aria-invalid', 'true');
    } else {
      el.textContent = '';
      el.hidden = true;
      target.removeAttribute('aria-invalid');
    }
  }
  function checkText(input) {
    var v = input.value.trim();
    var text = '';
    if (!v) { text = I.err_required; }
    else if (input.type === 'email' && !emailRe.test(v)) { text = I.err_email; }
    else if (input.type === 'tel' && (v.replace(/\D/g, '').length < 8 || /[^\d\s+().-]/.test(v))) { text = I.err_phone; }
    setError(input, input.id, text);
    return !text;
  }
  function checkGroup(group) {
    var any = all('input', group).some(function (i) { return i.checked; });
    setError(group, group.id, any ? '' : (group.id === 'q-services' ? I.err_service : I.err_required));
    return any;
  }
  function validateStep(n) {
    var step = steps[n - 1];
    var firstBad = null;
    all('fieldset[data-group], input[required]', step).forEach(function (node) {
      var ok, focusTarget = node;
      if (node.tagName === 'FIELDSET') { ok = checkGroup(node); focusTarget = node.querySelector('input'); }
      else { ok = checkText(node); }
      if (!ok && !firstBad) { firstBad = focusTarget; }
    });
    if (firstBad) {
      firstBad.focus({ preventScroll: true });
      var holder = firstBad.closest('.field, .fieldset') || firstBad;
      holder.scrollIntoView({ behavior: behavior(), block: 'center' });
      return false;
    }
    return true;
  }
  all('input[required]', form).forEach(function (input) {
    input.addEventListener('blur', function () { if (input.value.trim() || input.getAttribute('aria-invalid')) { checkText(input); } });
    input.addEventListener('input', function () { if (input.getAttribute('aria-invalid')) { checkText(input); } });
  });
  all('fieldset[data-group]', form).forEach(function (group) {
    group.addEventListener('change', function () { if (group.getAttribute('aria-invalid')) { checkGroup(group); } });
  });

  /* Values, summary and draft */
  function labelOf(input) {
    var t = input.closest('label');
    if (!t) { return input.value; }
    var span = t.querySelector('.opt__text') || t.querySelector('span');
    return span ? span.textContent.trim() : input.value;
  }
  function values() {
    var out = {};
    all('input, textarea', form).forEach(function (el) {
      if (!el.name) { return; }
      if (el.type === 'radio') { if (el.checked) { out[el.name] = el.value; } }
      else if (el.type === 'checkbox') { out[el.name] = out[el.name] || []; if (el.checked) { out[el.name].push(el.value); } }
      else { out[el.name] = el.value; }
    });
    return out;
  }
  function chosen(name) {
    return all('input[name="' + name + '"]:checked', form).map(labelOf);
  }
  function summary() {
    var v = values();
    var size = [];
    if (v.floors && v.floors.trim()) { size.push(v.floors.trim() + ' ' + I.floors_unit); }
    if (v.area && v.area.trim()) { size.push(v.area.trim() + ' m2'); }
    return [
      { step: 1, title: I.w1, rows: [[I.f_type, chosen('type').join('')], [I.f_location, (v.location || '').trim()], [sizeLabel(), size.join(', ')]] },
      { step: 2, title: I.w2, rows: [[I.f_services, chosen('services').join('\n')], [I.f_contract, chosen('contract').join('')], [I.f_start_short, chosen('start').join('')]] },
      { step: 3, title: I.w3, rows: [[I.f_name, (v.name || '').trim()], [I.f_company, (v.company || '').trim()], [I.f_email, (v.email || '').trim()], [I.f_phone, (v.phone || '').trim()], [I.f_pref, chosen('pref').join('')], [I.f_info, (v.info || '').trim()]] }
    ];
  }
  function sizeLabel() {
    var lg = form.querySelector('#q-floors');
    var fs = lg ? lg.closest('fieldset') : null;
    var legend = fs ? fs.querySelector('legend') : null;
    return legend ? legend.textContent.replace(/\s*\(.*\)\s*$/, '').trim() : I.f_floors;
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function buildReview() {
    var html = '';
    summary().forEach(function (g) {
      html += '<section class="review__group"><div class="review__head"><h4>' + esc(g.title) + '</h4>' +
        '<button type="button" class="review__edit" data-edit="' + g.step + '"><svg class="i" aria-hidden="true"><use href="#i-edit"/></svg>' +
        esc(I.edit) + '<span class="sr-only">: ' + esc(g.title) + '</span></button></div><dl>';
      g.rows.forEach(function (r) {
        var empty = !r[1];
        html += '<div><dt>' + esc(r[0]) + '</dt><dd' + (empty ? ' class="is-empty"' : '') + '>' + esc(empty ? I.not_given : r[1]) + '</dd></div>';
      });
      html += '</dl></section>';
    });
    reviewBox.innerHTML = html;
  }
  reviewBox.addEventListener('click', function (e) {
    var b = e.target.closest ? e.target.closest('[data-edit]') : null;
    if (b) { showStep(+b.getAttribute('data-edit')); }
  });

  function hasContent(v) {
    return Object.keys(v).some(function (k) { var x = v[k]; return Array.isArray(x) ? x.length : (x && String(x).trim()); });
  }
  function saveDraft() {
    var v = values();
    if (!hasContent(v)) { store.clear(); return; }
    store.set({ v: v, step: current });
  }
  function fill(v) {
    all('input, textarea', form).forEach(function (el) {
      if (!el.name || !(el.name in v)) { return; }
      var x = v[el.name];
      if (el.type === 'radio') { el.checked = el.value === x; }
      else if (el.type === 'checkbox') { el.checked = Array.isArray(x) && x.indexOf(el.value) > -1; }
      else { el.value = x || ''; }
    });
  }
  function resetForm() {
    form.reset();
    all('[aria-invalid]', form).forEach(function (n) { n.removeAttribute('aria-invalid'); });
    all('.error', form).forEach(function (n) { n.hidden = true; n.textContent = ''; });
  }
  form.addEventListener('input', saveDraft);
  form.addEventListener('change', saveDraft);

  draftNote.querySelector('[data-clear]').addEventListener('click', function () {
    resetForm();
    store.clear();
    draftNote.hidden = true;
    showStep(1);
  });

  /* Navigation */
  btnNext.addEventListener('click', function () {
    if (busy) { return; }
    if (validateStep(current)) { showStep(current + 1); }
  });
  btnBack.addEventListener('click', function () {
    if (busy || current === 1) { return; }
    showStep(current - 1);
  });
  /* Enter in a text field moves to the next step instead of sending early. */
  form.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'BUTTON') { return; }
    if (e.target.tagName === 'INPUT') {
      e.preventDefault();
      if (current < total && !busy && validateStep(current)) { showStep(current + 1); }
    }
  });
  form.addEventListener('submit', function (e) {
    e.preventDefault();
    if (current !== total) {
      if (!busy && validateStep(current)) { showStep(current + 1); }
      return;
    }
    for (var n = 1; n < total; n++) {
      if (!validateStepQuiet(n)) { showStep(n, { focus: true }); window.setTimeout(function () { validateStep(current); }, reduce ? 0 : 260); return; }
    }
    complete();
  });
  function validateStepQuiet(n) {
    var ok = true;
    all('fieldset[data-group], input[required]', steps[n - 1]).forEach(function (node) {
      if (node.tagName === 'FIELDSET') { if (!all('input', node).some(function (i) { return i.checked; })) { ok = false; } }
      else if (!node.value.trim() || (node.type === 'email' && !emailRe.test(node.value.trim()))) { ok = false; }
    });
    return ok;
  }

  /* Success */
  var lastSummary = null, lastRef = '';
  function reference() {
    var t = new Date();
    var p = function (x) { return (x < 10 ? '0' : '') + x; };
    var r = Math.floor(Math.random() * 10000);
    return 'WCPM-' + String(t.getFullYear()).slice(2) + p(t.getMonth() + 1) + p(t.getDate()) + '-' + ('000' + r).slice(-4);
  }
  function complete() {
    lastSummary = summary();
    lastRef = reference();
    d.getElementById('wiz-ref').textContent = lastRef;
    store.clear();
    draftNote.hidden = true;
    form.hidden = true;
    success.hidden = false;
    success.focus({ preventScroll: true });
    var card = success.closest('.wiz-card') || success;
    var top = card.getBoundingClientRect().top;
    if (top < 0 || top > window.innerHeight * 0.5) {
      window.scrollTo({ top: window.scrollY + top - (header ? header.offsetHeight : 0) - 16, behavior: behavior() });
    }
  }
  success.querySelector('[data-new]').addEventListener('click', function () {
    resetForm();
    store.clear();
    success.hidden = true;
    form.hidden = false;
    current = 1;
    showStep(1);
  });

  /* Print summary: logo, reference and summary only */
  var sheet = d.getElementById('print-sheet');
  success.querySelector('[data-print]').addEventListener('click', function () {
    if (!sheet || !lastSummary) { return; }
    var logo = d.querySelector('.site-header .wm-logo');
    var t = new Date();
    var html = (logo ? logo.outerHTML : '') + '<h1>' + esc(I.print_title) + '</h1>' +
      '<p class="ps-ref"><strong>' + esc(I.reference) + ': ' + esc(lastRef) + '</strong> · ' + esc(I.date) + ': ' + t.toLocaleDateString(lang === 'km' ? 'km-KH' : 'en-GB') + '</p>';
    lastSummary.forEach(function (g) {
      html += '<h2>' + esc(g.title) + '</h2><dl>';
      g.rows.forEach(function (r) { html += '<div><dt>' + esc(r[0]) + '</dt><dd>' + esc(r[1] || I.not_given) + '</dd></div>'; });
      html += '</dl>';
    });
    html += '<p class="ps-foot">Win Clean Property Management · 012 217 312 · No. 90G, Street 154, Phnom Penh</p>';
    sheet.innerHTML = html;
    root.classList.add('print-summary');
    var off = function () { root.classList.remove('print-summary'); window.removeEventListener('afterprint', off); };
    window.addEventListener('afterprint', off);
    window.print();
    window.setTimeout(off, 1000);
  });

  /* Hero quick start: choose the property type, then continue in the form */
  all('.qs__chip').forEach(function (chip) {
    chip.addEventListener('click', function (e) {
      e.preventDefault();
      var type = chip.getAttribute('data-type');
      var radio = form.querySelector('input[name="type"][value="' + type + '"]');
      if (!radio) { return; }
      if (!success.hidden) { success.hidden = true; form.hidden = false; resetForm(); }
      radio.checked = true;
      var group = d.getElementById('q-type');
      if (group.getAttribute('aria-invalid')) { checkGroup(group); }
      saveDraft();
      var opt = radio.closest('.opt');
      if (current !== 1) { showStep(1, { focus: false }); }
      var y = window.scrollY + quote.getBoundingClientRect().top - (header ? header.offsetHeight : 0);
      window.scrollTo({ top: y, behavior: behavior() });
      radio.focus({ preventScroll: true });
      if (opt && !reduce) {
        opt.classList.remove('is-flash');
        void opt.offsetWidth;
        opt.classList.add('is-flash');
      }
      if (live) { live.textContent = stepText(1) + ': ' + stepName(1) + '. ' + labelOf(radio); }
    });
  });

  /* Start: restore a saved draft */
  root.classList.add('wiz-ready');
  steps.forEach(function (s) { s.classList.remove('is-active'); });
  steps[0].classList.add('is-active');
  var saved = store.get();
  if (saved && saved.v && hasContent(saved.v)) {
    fill(saved.v);
    draftNote.hidden = false;
    var st = Math.min(Math.max(+saved.step || 1, 1), total);
    for (var k = 1; k < st; k++) { if (!validateStepQuiet(k)) { st = k; break; } }
    current = st;
    steps.forEach(function (s) { s.classList.remove('is-active'); });
    steps[st - 1].classList.add('is-active');
    if (st === total) { buildReview(); }
  }
  updateChrome();
})();
