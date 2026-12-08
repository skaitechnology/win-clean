/* Win Clean Property Management · Concept 01 V2, Corporate Premium
   Vanilla JavaScript, no dependencies, works from file://. All content is visible without this file. */
(function () {
  'use strict';

  var doc = document;
  var root = doc.documentElement;
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasIO = 'IntersectionObserver' in window;
  var behavior = reduce ? 'auto' : 'smooth';

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }
  function trim(v) { return String(v || '').replace(/^\s+|\s+$/g, ''); }

  root.classList.add('js-ok');

  /* ---------- Header: tightens after scrolling ---------- */
  var header = $('#site-header');
  if (header) {
    var scrolled = false;
    var onScroll = function () {
      var y = window.pageYOffset || root.scrollTop || 0;
      var next = scrolled ? y > 8 : y > 28;
      if (next !== scrolled) { scrolled = next; header.classList.toggle('is-scrolled', scrolled); }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
  }

  /* ---------- Mobile menu ---------- */
  var toggle = $('.menu-toggle');
  var nav = $('#site-nav');
  if (toggle && nav) {
    var label = $('.sr-only', toggle);
    var setMenu = function (open) {
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
      nav.classList.toggle('is-open', open);
      header.classList.toggle('is-open', open);
      root.classList.toggle('menu-open', open);
      if (label) { label.textContent = open ? toggle.getAttribute('data-close') : toggle.getAttribute('data-open'); }
    };
    toggle.addEventListener('click', function () { setMenu(toggle.getAttribute('aria-expanded') !== 'true'); });
    nav.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) { setMenu(false); } });
    doc.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && toggle.getAttribute('aria-expanded') === 'true') { setMenu(false); toggle.focus(); }
    });
    if (window.matchMedia) {
      var wide = window.matchMedia('(min-width: 1200px)');
      var onWide = function (e) { if (e.matches) { setMenu(false); } };
      if (wide.addEventListener) { wide.addEventListener('change', onWide); } else if (wide.addListener) { wide.addListener(onWide); }
    }
  }

  /* ---------- Signature motion: headings rise line by line ---------- */
  function runLines(el) {
    if (el.classList.contains('is-done') || el.classList.contains('is-split')) { return; }
    var original = el.innerHTML;
    var lineHeight = parseFloat(window.getComputedStyle(el).lineHeight) || el.offsetHeight;
    var units = $$('.ph', el);
    var blockMode = false;
    var lines = [];

    if (!units.length) {
      var words = trim(el.textContent).split(/[ \n\t]+/);
      el.textContent = '';
      words.forEach(function (w, i) {
        var s = doc.createElement('span');
        s.textContent = w;
        el.appendChild(s);
        if (i < words.length - 1) { el.appendChild(doc.createTextNode(' ')); }
        units.push(s);
      });
    }
    var top = null;
    units.forEach(function (u) {
      if (u.offsetHeight > lineHeight * 1.6) { blockMode = true; }
      var t = u.offsetTop;
      if (top === null || Math.abs(t - top) > lineHeight * 0.5) { lines.push([]); top = t; }
      lines[lines.length - 1].push(u.textContent);
    });

    var build = function (asBlock) {
      el.textContent = '';
      var list = asBlock ? [null] : lines;
      list.forEach(function (ln, i) {
        var mask = doc.createElement('span');
        var inner = doc.createElement('span');
        mask.className = 'ln';
        inner.className = 'ln__i';
        inner.style.setProperty('--l', i);
        if (asBlock) { mask.style.whiteSpace = 'normal'; inner.innerHTML = original; } else { inner.textContent = ln.join(' '); }
        mask.appendChild(inner);
        el.appendChild(mask);
      });
      return list.length;
    };

    var count = build(blockMode);
    if (!blockMode && el.scrollWidth > el.clientWidth + 2) { count = build(true); }
    el.classList.add('is-split');
    void el.offsetWidth;
    el.classList.add('is-in');
    window.setTimeout(function () {
      el.innerHTML = original;
      el.classList.add('is-done');
      el.classList.remove('is-split', 'is-in');
    }, count * 95 + 60 + 900);
  }

  /* ---------- Key figures: count up once ---------- */
  function countUp(el, delay) {
    var target = parseInt(el.getAttribute('data-count'), 10);
    if (isNaN(target) || !window.requestAnimationFrame) { return; }
    var duration = 900 + Math.min(target, 40) * 16;
    var start = null;
    el.style.display = 'inline-block';
    el.style.minWidth = el.offsetWidth + 'px';
    el.textContent = '0';
    var tick = function (now) {
      if (start === null) { start = now + delay; }
      var p = Math.max(0, Math.min((now - start) / duration, 1));
      el.textContent = String(Math.round(target * (1 - Math.pow(1 - p, 3))));
      if (p < 1) { window.requestAnimationFrame(tick); } else { el.textContent = String(target); el.style.minWidth = ''; }
    };
    window.requestAnimationFrame(tick);
  }

  /* ---------- Reveal on scroll ---------- */
  $$('[data-stagger]').forEach(function (group) {
    $$('.reveal, .draw', group).forEach(function (el, i) { el.style.setProperty('--i', i); });
  });

  function activate(el) {
    if (el.classList.contains('sec-head')) {
      $$('.sec-head__num', el).forEach(function (n) { n.classList.add('is-in'); });
      var title = $('[data-lines]', el);
      if (title) { runLines(title); }
      return;
    }
    if (el.hasAttribute('data-count')) { countUp(el, 120); return; }
    if (el.hasAttribute('data-lines')) { runLines(el); return; }
    el.classList.add('is-in');
    $$('.draw', el).forEach(function (n) { n.classList.add('is-in'); });
    if (el.classList.contains('reveal')) {
      var index = parseInt(el.style.getPropertyValue('--i'), 10) || 0;
      window.setTimeout(function () { el.classList.remove('reveal', 'is-in'); }, index * 85 + 800);
    }
  }

  var targets = $$('.reveal, .sec-head, .eyebrow--draw, .draw, [data-lines], [data-count]').filter(function (el) {
    if (el.classList.contains('sec-head')) { return true; }
    if (el.closest('.sec-head')) { return false; }
    return true;
  });
  /* Figures count after their block has appeared. */
  $$('.figures [data-count]').forEach(function (n, i) { n.setAttribute('data-delay', i * 130); });

  if (reduce) {
    targets.length = 0;
  } else if (!hasIO) {
    $$('.reveal, .draw, .sec-head__num, .eyebrow--draw').forEach(function (el) { el.classList.add('is-in'); });
    $$('[data-lines]').forEach(function (el) { el.classList.add('is-done'); });
  } else {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        io.unobserve(entry.target);
        if (entry.target.hasAttribute('data-count')) {
          countUp(entry.target, 260 + (parseInt(entry.target.getAttribute('data-delay'), 10) || 0));
          return;
        }
        activate(entry.target);
      });
    }, { rootMargin: '0px 0px -7% 0px', threshold: 0.06 });
    targets.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Navigation: current section ---------- */
  var navLinks = $$('.site-nav__link');
  if (hasIO && navLinks.length) {
    var owner = { about: 'about', services: 'services', industries: 'industries', why: 'why', news: 'news', contact: 'contact', top: '', quote: '' };
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) { return; }
        var id = owner[entry.target.id] || '';
        navLinks.forEach(function (a) { a.classList.toggle('is-active', !!id && a.getAttribute('href') === '#' + id); });
      });
    }, { rootMargin: '-42% 0px -56% 0px' });
    Object.keys(owner).forEach(function (id) { var s = doc.getElementById(id); if (s) { spy.observe(s); } });
  }

  /* ---------- Mobile action bar: hidden while a main button or the form is on screen ---------- */
  var bar = $('#mobile-bar');
  if (bar && hasIO) {
    var seen = [];
    var barIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        var i = seen.indexOf(entry.target);
        if (entry.isIntersecting && i < 0) { seen.push(entry.target); }
        if (!entry.isIntersecting && i >= 0) { seen.splice(i, 1); }
      });
      bar.classList.toggle('is-hidden', seen.length > 0);
    });
    [$('.hero__actions'), $('#quote'), $('#contact'), $('.site-footer')].forEach(function (el) { if (el) { barIO.observe(el); } });
  } else if (bar) {
    bar.classList.remove('is-hidden');
  }

  /* ---------- Storage (may be blocked on file:// or in private mode) ---------- */
  var store = {
    get: function (k) { try { return window.localStorage.getItem(k); } catch (e) { return null; } },
    set: function (k, v) { try { window.localStorage.setItem(k, v); } catch (e) { /* ignore */ } },
    del: function (k) { try { window.localStorage.removeItem(k); } catch (e) { /* ignore */ } }
  };

  /* ---------- Quotation wizard ---------- */
  var form = $('#quote-form');
  var I = {};
  try { I = JSON.parse($('#wz-i18n').textContent); } catch (e) { I = {}; }

  if (form) {
    var KEY = 'wcpm-quote-' + (I.lang || root.lang);
    var steps = $$('.wz__step', form);
    var success = $('#quote-success');
    var live = $('#wz-live');
    var draftNote = $('#wz-draft');
    var bars = $$('.wz__bar li', form);
    var cur = 1;
    var maxSeen = 1;
    var restoring = false;
    var names = [I.st1, I.st2, I.st3, I.st4];

    var stepEl = function (n) { return steps[n - 1]; };
    var heading = function (n) { return $('.wz__title', stepEl(n)); };

    /* Errors */
    var showError = function (id, msg, fields) {
      var box = doc.getElementById(id + '-err');
      fields.forEach(function (f) { if (msg) { f.setAttribute('aria-invalid', 'true'); } else { f.removeAttribute('aria-invalid'); } });
      var group = $('#' + id + ' .choices');
      if (group) { group.setAttribute('data-invalid', msg ? 'true' : 'false'); }
      if (box) {
        var span = $('span', box);
        if (span.textContent !== msg || box.hidden === !!msg) { span.textContent = msg; box.hidden = !msg; }
      }
      return !msg;
    };
    var checks = {
      'q-type': function () {
        var boxes = $$('input[name="type"]', form);
        return [boxes.some(function (b) { return b.checked; }) ? '' : I.e_type, boxes];
      },
      'q-location': function () { var f = $('#q-location'); return [trim(f.value) ? '' : I.e_required, [f]]; },
      'q-floors': function () { var f = $('#q-floors'); var v = trim(f.value); return [!v || /^\d[\d\s.,]*$/.test(v) ? '' : I.e_number, [f]]; },
      'q-area': function () { var f = $('#q-area'); var v = trim(f.value); return [!v || /^\d[\d\s.,]*$/.test(v) ? '' : I.e_number, [f]]; },
      'q-services': function () {
        var boxes = $$('input[name="services"]', form);
        return [boxes.some(function (b) { return b.checked; }) ? '' : I.e_services, boxes];
      },
      'q-contract': function () {
        var boxes = $$('input[name="contract"]', form);
        return [boxes.some(function (b) { return b.checked; }) ? '' : I.e_choice, boxes];
      },
      'q-name': function () { var f = $('#q-name'); return [trim(f.value) ? '' : I.e_required, [f]]; },
      'q-company': function () { var f = $('#q-company'); return [trim(f.value) ? '' : I.e_required, [f]]; },
      'q-email': function () {
        var f = $('#q-email'); var v = trim(f.value);
        return [!v ? I.e_required : (/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v) ? '' : I.e_email), [f]];
      },
      'q-phone': function () {
        var f = $('#q-phone'); var v = trim(f.value);
        return [!v ? I.e_required : (/^[+]?[\d\s().-]+$/.test(v) && v.replace(/\D/g, '').length >= 8 ? '' : I.e_phone), [f]];
      }
    };
    var stepChecks = { 1: ['q-type', 'q-location', 'q-floors', 'q-area'], 2: ['q-services', 'q-contract'], 3: ['q-name', 'q-company', 'q-email', 'q-phone'], 4: [] };

    /* Returns the first field with a problem, or null. paint=false checks silently. */
    var validate = function (n, paint) {
      var first = null;
      stepChecks[n].forEach(function (id) {
        var r = checks[id]();
        if (paint) { showError(id, r[0], r[1]); }
        if (r[0] && !first) { first = r[1][0]; }
      });
      return first;
    };
    var recheck = function (target) {
      var holder = target.closest('[id^="q-"]');
      if (target.id && checks[target.id]) { holder = target; }
      if (!holder || !checks[holder.id]) { return; }
      var fields = checks[holder.id]()[1];
      if (fields[0].getAttribute('aria-invalid') === 'true') { var r = checks[holder.id](); showError(holder.id, r[0], r[1]); }
    };

    /* Summary */
    var valueOf = function (el) {
      var picked = $$('input[type="radio"]:checked, input[type="checkbox"]:checked', el);
      if ($$('input[type="radio"], input[type="checkbox"]', el).length) {
        return picked.map(function (p) {
          var t = $('.choice__title', p.parentNode) || $('span', p.parentNode);
          return trim(t ? t.textContent : p.value);
        }).join(', ');
      }
      var f = $('input, textarea', el);
      return f ? trim(f.value) : '';
    };
    var renderSummary = function (target) {
      $$('.sum__group', target).forEach(function (g) {
        var n = parseInt(g.getAttribute('data-sum-step'), 10);
        var list = $('.sum__list', g);
        list.textContent = '';
        $$('[data-sum]', stepEl(n)).forEach(function (el) {
          var row = doc.createElement('div');
          row.className = 'sum__row';
          var dt = doc.createElement('dt');
          var dd = doc.createElement('dd');
          var v = valueOf(el);
          dt.textContent = el.getAttribute('data-sum');
          dd.textContent = v || I.notset;
          if (!v) { dd.className = 'is-empty'; }
          row.appendChild(dt);
          row.appendChild(dd);
          list.appendChild(row);
        });
      });
    };

    /* Progress and step display */
    var setProgress = function (n) {
      form.setAttribute('data-step', String(n));
      $('#wz-n').textContent = n;
      $('#wz-name').textContent = names[n - 1] || '';
      bars.forEach(function (li, i) {
        var s = i + 1;
        li.classList.toggle('is-current', s === n);
        li.classList.toggle('is-done', s < n || (s <= maxSeen && s !== n));
      });
    };
    var show = function (n, opts) {
      opts = opts || {};
      var dir = n < cur ? 'back' : 'next';
      cur = n;
      if (n > maxSeen) { maxSeen = n; }
      if (n === 4) { renderSummary($('#wz-sum')); }
      steps.forEach(function (s, i) {
        var on = i + 1 === n;
        s.classList.toggle('is-active', on);
        s.classList.remove('is-entering', 'is-back');
        if (on && opts.animate !== false && !reduce) {
          void s.offsetWidth;
          s.classList.add('is-entering');
          if (dir === 'back') { s.classList.add('is-back'); }
        }
      });
      setProgress(n);
      if (live && opts.announce !== false) { live.textContent = I.step + ' ' + n + ' ' + I.of + ' 4: ' + (names[n - 1] || ''); }
      if (opts.focus !== false) {
        heading(n).focus({ preventScroll: true });
        var r = form.getBoundingClientRect();
        if (r.top < 70 || r.top > window.innerHeight * 0.6) {
          form.scrollIntoView({ block: 'start', behavior: behavior });
        }
      }
      save();
    };

    var goNext = function () {
      var bad = validate(cur, true);
      if (bad) {
        bad.focus({ preventScroll: true });
        (bad.closest('.field') || bad).scrollIntoView({ block: 'center', behavior: behavior });
        return;
      }
      if (cur < 4) { show(cur + 1); }
    };
    var goTo = function (n) {
      if (n === cur) { return; }
      if (n > cur) {
        for (var s = cur; s < n; s++) { if (validate(s, s === cur)) { if (s !== cur) { show(s); validate(s, true); } return; } }
      }
      show(n);
    };

    /* Draft */
    var collect = function () {
      var data = {};
      $$('input[name], textarea[name]', form).forEach(function (f) {
        if (f.type === 'radio') { if (f.checked) { data[f.name] = f.value; } }
        else if (f.type === 'checkbox') { data[f.name] = data[f.name] || []; if (f.checked) { data[f.name].push(f.value); } }
        else { data[f.name] = f.value; }
      });
      return data;
    };
    var isEmpty = function (data) {
      return !Object.keys(data).some(function (k) { var v = data[k]; return Array.isArray(v) ? v.length : trim(v); });
    };
    function save() {
      if (restoring) { return; }
      var data = collect();
      if (isEmpty(data)) { store.del(KEY); return; }
      store.set(KEY, JSON.stringify({ v: data, step: cur, max: maxSeen }));
    }
    var apply = function (data) {
      $$('input[name], textarea[name]', form).forEach(function (f) {
        var v = data[f.name];
        if (f.type === 'radio') { f.checked = v === f.value; }
        else if (f.type === 'checkbox') { f.checked = Array.isArray(v) && v.indexOf(f.value) >= 0; }
        else { f.value = typeof v === 'string' ? v : ''; }
      });
      syncQuick();
    };
    var clearErrors = function () {
      Object.keys(checks).forEach(function (id) { showError(id, '', checks[id]()[1]); });
    };

    /* Quick start chips in the hero */
    var chips = $$('[data-qs]');
    function syncQuick() {
      var picked = $('input[name="type"]:checked', form);
      chips.forEach(function (c) { c.classList.toggle('is-picked', !!picked && c.getAttribute('data-qs') === picked.value); });
    }
    var resetAll = function () {
      form.reset();
      apply({});
      clearErrors();
      store.del(KEY);
      maxSeen = 1;
      if (draftNote) { draftNote.hidden = true; }
    };
    var reopen = function () {
      success.hidden = true;
      form.hidden = false;
    };
    chips.forEach(function (c) {
      c.addEventListener('click', function (e) {
        e.preventDefault();
        if (!success.hidden) { resetAll(); reopen(); }
        var radio = $('input[name="type"][value="' + c.getAttribute('data-qs') + '"]', form);
        if (!radio) { return; }
        radio.checked = true;
        showError('q-type', '', checks['q-type']()[1]);
        syncQuick();
        show(1, { focus: false });
        $('#quote').scrollIntoView({ block: 'start', behavior: behavior });
        heading(1).focus({ preventScroll: true });
        var card = radio.closest('.choice');
        card.classList.remove('is-flash');
        void card.offsetWidth;
        card.classList.add('is-flash');
      });
    });

    /* Events */
    var engage = function () { form.classList.add('is-engaged'); };
    form.addEventListener('focusin', engage);
    form.addEventListener('pointerdown', engage);
    form.addEventListener('input', function (e) { recheck(e.target); save(); });
    form.addEventListener('change', function (e) {
      recheck(e.target);
      if (e.target.name === 'type') { syncQuick(); }
      save();
    });
    form.addEventListener('keydown', function (e) {
      var t = e.target;
      if (e.key === 'Enter' && t.tagName === 'INPUT') { e.preventDefault(); }
    });
    form.addEventListener('click', function (e) {
      var b = e.target.closest ? e.target.closest('button') : null;
      if (!b) { return; }
      if (b.getAttribute('data-wz') === 'next') { goNext(); }
      else if (b.getAttribute('data-wz') === 'back') { if (cur > 1) { show(cur - 1); } }
      else if (b.hasAttribute('data-goto')) {
        var n = parseInt(b.getAttribute('data-goto'), 10);
        var li = b.closest('.wz__bar li');
        if (li && !li.classList.contains('is-done')) { return; }
        goTo(n);
      }
    });
    if (draftNote) {
      $('#wz-clear').addEventListener('click', function () { resetAll(); show(1); });
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (cur !== 4) { goNext(); return; }
      for (var s = 1; s <= 3; s++) {
        if (validate(s, false)) { show(s); var bad = validate(s, true); bad.focus(); return; }
      }
      var d = new Date();
      var p2 = function (x) { return (x < 10 ? '0' : '') + x; };
      var ref = 'WCPM-' + String(d.getFullYear()).slice(2) + p2(d.getMonth() + 1) + p2(d.getDate()) + '-' + String(Math.floor(1000 + Math.random() * 9000));
      $('#wz-ref').textContent = ref;
      $('#wz-date').textContent = d.getFullYear() + '-' + p2(d.getMonth() + 1) + '-' + p2(d.getDate());
      var printSum = $('#wz-sum-print');
      printSum.innerHTML = $('#wz-sum').innerHTML;
      store.del(KEY);
      if (draftNote) { draftNote.hidden = true; }
      form.hidden = true;
      success.hidden = false;
      success.focus({ preventScroll: true });
      $('#quote').scrollIntoView({ block: 'start', behavior: behavior });
    });
    $('#wz-print').addEventListener('click', function () { window.print(); });
    $('#wz-new').addEventListener('click', function () {
      resetAll();
      reopen();
      show(1);
    });

    /* Start: restore a saved draft */
    var saved = null;
    try { saved = JSON.parse(store.get(KEY) || 'null'); } catch (e) { saved = null; }
    if (saved && saved.v && !isEmpty(saved.v)) {
      restoring = true;
      apply(saved.v);
      var target = Math.min(Math.max(parseInt(saved.step, 10) || 1, 1), 4);
      for (var s = 1; s < target; s++) { if (validate(s, false)) { target = s; break; } }
      maxSeen = Math.max(target, Math.min(parseInt(saved.max, 10) || 1, 4));
      restoring = false;
      show(target, { focus: false, animate: false, announce: false });
      if (draftNote) { draftNote.hidden = false; }
    } else {
      show(1, { focus: false, animate: false, announce: false });
    }
  }

  /* ---------- Office video: plays only while visible, always with a pause button ---------- */
  var video = $('#office-video');
  var vbtn = $('#video-toggle');
  if (video && vbtn) {
    video.removeAttribute('controls');
    /* Fetch the first frames only when motion is allowed; with reduced motion nothing loads until Play. */
    if (!reduce) { video.preload = 'metadata'; }
    vbtn.hidden = false;
    var userPaused = reduce;
    var vtext = $('.visit__toggle-text', vbtn);
    var sync = function () {
      var paused = video.paused;
      vbtn.classList.toggle('is-paused', paused);
      vtext.textContent = paused ? I.play : I.pause;
    };
    var tryPlay = function () {
      var p = video.play();
      if (p && p.catch) { p.catch(function () { sync(); }); }
    };
    vbtn.addEventListener('click', function () {
      if (video.paused) { userPaused = false; tryPlay(); } else { userPaused = true; video.pause(); }
    });
    video.addEventListener('play', sync);
    video.addEventListener('pause', sync);
    sync();
    if (hasIO) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting && !userPaused) { tryPlay(); }
          if (!entry.isIntersecting && !video.paused) { video.pause(); }
        });
      }, { threshold: 0.35 }).observe(video);
    }
  }
})();
