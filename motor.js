/* Motor del quiz Mounjaro Roxo (modelado 1:1 del original).
   Lee window.QUIZ (config) + steps.json (pasos traducidos) y dibuja cada paso.
   Tipos de capa: text, image, button, options, field, weight, height, loading,
   audio, video, metric, alert, comparison. */
(function () {
  'use strict';
  var C = window.QUIZ || {};
  var T = C.ui || {};
  var STEPS = [], IDX = {}, cur = 0, vars = {}, timers = [];
  var app = document.getElementById('app');
  var bar = document.getElementById('bar');

  // ---------- utilidades ----------
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }
  function strip(h) { var d = document.createElement('div'); d.innerHTML = h || ''; return (d.textContent || '').trim(); }
  function fmt(n) { var r = Math.round(n * 10) / 10; return Number.isInteger(r) ? String(r) : r.toFixed(1).replace('.', T.decimal || '.'); }
  function evalNum(expr) {
    if (!/^[0-9.+\-*/() ]+$/.test(expr)) return null;
    try { var v = Function('return (' + expr + ')')(); return isFinite(v) ? v : null; } catch (e) { return null; }
  }
  function tpl(s) {
    if (!s) return '';
    s = String(s).replace(/\{\{\s*([^}\s][^}]*?)\s*\}\}/g, function (m, k) {
      var v = vars[k.trim()]; return v == null ? '' : (Array.isArray(v) ? v.join(', ') : String(v));
    });
    // calc(...) con paréntesis anidados
    var out = '', i = 0;
    while (true) {
      var j = s.indexOf('calc(', i);
      if (j < 0) { out += s.slice(i); break; }
      out += s.slice(i, j);
      var depth = 0, k = j + 4, end = -1;
      for (; k < s.length; k++) { if (s[k] === '(') depth++; else if (s[k] === ')') { depth--; if (depth === 0) { end = k; break; } } }
      if (end < 0) { out += s.slice(j); break; }
      var v = evalNum(s.slice(j + 5, end).replace(/&nbsp;/g, ''));
      out += v == null ? '' : fmt(v);
      i = end + 1;
    }
    return out;
  }
  function num(expr) {
    var s = tpl(expr).replace(T.decimal || '.', '.').trim();
    var v = Number(s); return isFinite(v) ? v : evalNum(s);
  }
  function cmp(a, op, b) {
    switch (op) { case '<': return a < b; case '>': return a > b; case '<=': return a <= b; case '>=': return a >= b; case '==': case '=': return a === b; case '!=': return a !== b; }
    return false;
  }
  function visible(l) {
    if (!l.when || !l.when.length) return true;
    return l.when.some(function (g) { return g.every(function (c) { var a = num(c.expr), b = num(c.value); return a != null && b != null && cmp(a, c.op, b); }); });
  }
  function px(ev, data) { try { if (window.fbq) fbq('track', ev, data || {}); } catch (e) {} }
  function save() { try { sessionStorage.setItem('mrj_vars', JSON.stringify(vars)); sessionStorage.setItem('mrj_step', String(cur)); } catch (e) {} }

  // ---------- navegación ----------
  function go(to) {
    timers.forEach(clearTimeout); timers = [];
    document.querySelectorAll('video,audio').forEach(function (m) { try { m.pause(); } catch (e) {} });
    var n = (to && IDX[to] != null) ? IDX[to] : cur + 1;
    if (n >= STEPS.length) n = STEPS.length - 1;
    cur = n; save(); render(); window.scrollTo(0, 0);
    try { history.pushState({ s: cur }, '', location.pathname + location.search + '#' + STEPS[cur].id); } catch (e) {}
  }
  window.addEventListener('popstate', function (e) {
    if (e.state && e.state.s != null) { cur = e.state.s; render(); }
  });
  function checkout(url) {
    px('InitiateCheckout', { value: C.value || 0, currency: C.currency || 'USD' });
    var u = url || C.checkout; var q = location.search.replace(/^\?/, '');
    if (q) u += (u.indexOf('?') < 0 ? '?' : '&') + q;
    location.href = u;
  }

  // ---------- capas ----------
  var R = {};
  R.text = function (l) { return el('div', 'prose', tpl(l.html)); };
  R.image = function (l) {
    var w = el('div', 'imgw'); var i = el('img', 'img'); i.src = l.src; i.alt = ''; i.loading = 'eager';
    if (l.width && l.height) { i.width = l.width; i.height = l.height; }
    w.appendChild(i); return w;
  };
  R.button = function (l, ctx) {
    var b = el('button', 'cta' + (l.pulse ? ' pulse' : ''), tpl(l.label)); b.type = 'button';
    b.onclick = function () {
      if (ctx.validate && !ctx.validate()) return;
      if (l.url || l.checkout) return checkout(l.url);
      go(l.to);
    };
    if (l.delay > 0) {
      b.style.display = 'none';
      var show = function () { b.style.display = ''; b.classList.add('appear'); };
      if (ctx.video) ctx.onVideoTime = function (t) { if (t >= l.delay) show(); };
      timers.push(setTimeout(show, l.delay * 1000 + (ctx.video ? 4000 : 0)));
    }
    ctx.button = b; return b;
  };
  R.options = function (l, ctx) {
    var g = el('div', 'opts ' + (l.cols === 'grid-cols-2' ? 'c2' : 'c1'));
    var sel = [];
    (l.options || []).forEach(function (o) {
      var c = el('button', 'opt' + (o.image ? ' hasimg' : '') + (l.cols === 'grid-cols-2' && o.image ? ' imgtop' : ''));
      c.type = 'button';
      if (o.image) { var im = el('img', 'optimg'); im.src = o.image; im.alt = ''; c.appendChild(im); }
      if (o.emoji) c.appendChild(el('span', 'emo', o.emoji));
      var lab = el('div', 'olab', tpl(o.label)); c.appendChild(lab);
      if (l.multiple || l.icon === 'select') c.appendChild(el('span', 'chk'));
      else if (l.icon === 'right' || o.to) c.appendChild(el('span', 'chev', '›'));
      c.onclick = function () {
        var txt = strip((o.label || '').split('</p>')[0]);
        if (l.multiple) {
          var k = sel.indexOf(txt);
          if (k < 0) { sel.push(txt); c.classList.add('on'); } else { sel.splice(k, 1); c.classList.remove('on'); }
          vars[l.name] = sel.slice();
        } else {
          g.querySelectorAll('.opt').forEach(function (x) { x.classList.remove('on'); });
          c.classList.add('on'); vars[l.name] = txt; save();
          if (o.to) setTimeout(function () { go(o.to); }, 250);
        }
      };
      g.appendChild(c);
    });
    return g;
  };
  R.field = function (l, ctx) {
    var w = el('div', 'field');
    if (l.label) w.appendChild(el('label', 'flab', tpl(l.label)));
    var isMail = /mail/i.test((l.label || '') + (l.placeholder || ''));
    var isTel = /whats|telefon|phone|tel/i.test((l.label || '') + (l.placeholder || ''));
    var i = el('input', 'inp'); i.placeholder = tpl(l.placeholder || ''); i.type = isMail ? 'email' : (isTel ? 'tel' : 'text');
    if (vars[l.name]) i.value = vars[l.name];
    i.oninput = function () { vars[l.name] = i.value; i.classList.remove('err'); };
    i.onkeydown = function (e) { if (e.key === 'Enter' && ctx.button) ctx.button.click(); };
    w.appendChild(i);
    var prev = ctx.validate;
    ctx.validate = function () {
      if (prev && !prev()) return false;
      var v = (i.value || '').trim();
      var ok = !l.required || (isMail ? /.+@.+\..+/.test(v) : (isTel ? v.replace(/\D/g, '').length >= 8 : v.length > 0));
      if (!ok) { i.classList.add('err'); i.focus(); return false; }
      vars[l.name] = v; save();
      if (isMail) px('Lead');
      return true;
    };
    setTimeout(function () { try { i.focus({ preventScroll: true }); } catch (e) {} }, 300);
    return w;
  };
  function ruler(l, unit, min, max) {
    var w = el('div', 'ruler');
    var v = vars[l.name] != null ? Number(vars[l.name]) : (l.value || Math.round((min + max) / 2));
    var big = el('div', 'rbig', '<b>' + v + '</b><span>' + unit + '</span>');
    var r = el('input', 'range'); r.type = 'range'; r.min = min; r.max = max; r.step = 1; r.value = v;
    function paint() { var p = (r.value - min) / (max - min) * 100; r.style.background = 'linear-gradient(90deg,var(--p) ' + p + '%,var(--pl) ' + p + '%)'; }
    r.oninput = function () { big.querySelector('b').textContent = r.value; vars[l.name] = Number(r.value); paint(); };
    vars[l.name] = v; paint();
    w.appendChild(big); w.appendChild(r);
    w.appendChild(el('div', 'rlim', '<span>' + min + ' ' + unit + '</span><span>' + max + ' ' + unit + '</span>'));
    return w;
  }
  R.weight = function (l) { return ruler(l, T.kg || 'kg', 30, 200); };
  R.height = function (l) { return ruler(l, T.cm || 'cm', 120, 220); };
  R.loading = function (l) {
    var w = el('div', 'loading');
    if (l.showTitle !== false) w.appendChild(el('h2', 'ltitle', tpl(l.title)));
    var pc = el('div', 'lpct', '0%'); if (l.showPercent !== false) w.appendChild(pc);
    var tr = el('div', 'ltrack'); var fi = el('div', 'lfill'); tr.appendChild(fi); w.appendChild(tr);
    w.appendChild(el('div', 'prose', tpl(l.html)));
    var secs = (l.seconds || 5) * 1000, t0 = Date.now();
    (function tick() {
      var p = Math.min(100, Math.round((Date.now() - t0) / secs * 100));
      pc.textContent = p + '%'; fi.style.width = p + '%';
      if (p < 100) timers.push(setTimeout(tick, 50)); else timers.push(setTimeout(function () { go(l.to); }, 300));
    })();
    return w;
  };
  R.audio = function (l) {
    var w = el('div', 'aud');
    var a = new Audio(l.src); a.preload = 'auto';
    var cov = el('img', 'acov'); cov.src = l.cover; cov.alt = '';
    var pb = el('button', 'aplay', '▶'); pb.type = 'button';
    var mid = el('div', 'amid'); var tr = el('div', 'atrack'); var fi = el('div', 'afill'); tr.appendChild(fi);
    var tm = el('div', 'atime', '0:00'); mid.appendChild(tr); mid.appendChild(tm);
    function mmss(s) { s = Math.max(0, Math.floor(s || 0)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
    a.addEventListener('loadedmetadata', function () { tm.textContent = mmss(a.duration); });
    a.addEventListener('timeupdate', function () { fi.style.width = (a.currentTime / (a.duration || 1) * 100) + '%'; tm.textContent = mmss(a.currentTime); });
    a.addEventListener('ended', function () { pb.textContent = '▶'; });
    pb.onclick = function () { if (a.paused) { a.play(); pb.textContent = '❚❚'; } else { a.pause(); pb.textContent = '▶'; } };
    tr.onclick = function (e) { var r = tr.getBoundingClientRect(); a.currentTime = (e.clientX - r.left) / r.width * (a.duration || 0); };
    w.appendChild(pb); w.appendChild(mid); w.appendChild(cov);
    return w;
  };
  R.video = function (l, ctx) {
    var w = el('div', 'vid');
    var v = document.createElement('video');
    v.src = l.src; v.poster = l.poster || ''; v.muted = true; v.autoplay = true; v.playsInline = true;
    v.setAttribute('playsinline', ''); v.setAttribute('webkit-playsinline', ''); v.preload = 'auto';
    var ov = el('div', 'vov', '<div class="vbox"><div>' + (T.soundOn || 'Click to turn on the sound') + '</div><span class="vplay">▶</span></div>');
    var pr = el('div', 'vprog'); var pf = el('div', 'vpfill'); pr.appendChild(pf);
    var started = false;
    ov.onclick = function () { started = true; v.muted = false; v.currentTime = 0; v.play(); ov.remove(); };
    v.onclick = function () { if (!started) return; if (v.paused) v.play(); else v.pause(); };
    v.addEventListener('timeupdate', function () {
      var d = v.duration || 1, x = v.currentTime / d; pf.style.width = (Math.pow(x, 0.6) * 100) + '%';
      if (started && ctx.onVideoTime) ctx.onVideoTime(v.currentTime);
    });
    w.appendChild(v); w.appendChild(ov); w.appendChild(pr);
    ctx.video = v; setTimeout(function () { v.play().catch(function () {}); }, 50);
    return w;
  };
  R.metric = function (l) {
    var w = el('div', 'metric');
    if (l.title) w.appendChild(el('div', 'mtitle', tpl(l.title)));
    if (l.subtitle) w.appendChild(el('div', 'msub', tpl(l.subtitle)));
    var tr = el('div', 'mtrack'); var dot = el('div', 'mdot'); dot.style.left = (l.percent || 0) + '%';
    dot.appendChild(el('div', 'mtip', T.you || 'You')); tr.appendChild(dot); w.appendChild(tr);
    var lg = el('div', 'mleg'); (l.legends || []).forEach(function (s) { lg.appendChild(el('span', '', s)); }); w.appendChild(lg);
    return w;
  };
  R.alert = function (l) { return el('div', 'alert', tpl(l.html)); };
  R.comparison = function (l) {
    var w = el('div', 'cmp');
    (l.items || []).forEach(function (it, i) {
      var c = el('div', 'citem' + (i ? ' goal' : ''));
      c.appendChild(el('div', 'clab', tpl(it.label)));
      var im = el('img', 'cimg'); im.src = it.image; im.alt = ''; c.appendChild(im);
      c.appendChild(el('div', 'cdesc', tpl(it.description)));
      var tr = el('div', 'ctrack'); var f = el('div', 'cfill'); f.style.width = (it.percent || 0) + '%'; tr.appendChild(f); c.appendChild(tr);
      c.appendChild(el('div', 'ccall', tpl(it.callout)));
      w.appendChild(c);
    });
    return w;
  };

  // ---------- render ----------
  function render() {
    var st = STEPS[cur]; if (!st) return;
    app.innerHTML = '';
    bar.style.width = ((cur + 1) / STEPS.length * 100) + '%';
    document.getElementById('top').style.display = st.showProgress === false ? 'none' : '';
    var wrap = el('div', 'layers'), ctx = {};
    st.layers.forEach(function (l) {
      if (!visible(l) || !R[l.type]) return;
      var cell = el('div', 'cell');
      var b = parseFloat(l.basis); if (b && b < 100) { cell.style.flexBasis = 'calc(' + b + '% - 8px)'; cell.style.maxWidth = 'calc(' + b + '% - 8px)'; }
      cell.appendChild(R[l.type](l, ctx)); wrap.appendChild(cell);
    });
    app.appendChild(wrap);
    px('ViewContent', { content_name: st.id });
  }

  function start(steps) {
    STEPS = steps; STEPS.forEach(function (s, i) { IDX[s.id] = i; });
    try { var sv = JSON.parse(sessionStorage.getItem('mrj_vars') || '{}'); vars = sv || {}; } catch (e) {}
    var h = location.hash.slice(1);
    if (h && IDX[h] != null && sessionStorage.getItem('mrj_step') != null) cur = IDX[h];
    try { history.replaceState({ s: cur }, '', location.pathname + location.search + '#' + STEPS[cur].id); } catch (e) {}
    render();
    // precarga de imágenes
    setTimeout(function () {
      JSON.stringify(STEPS).replace(/"(media\/[^"]+\.(?:webp|png|jpg|jpeg|svg))"/g, function (m, u) { var i = new Image(); i.src = u; });
    }, 800);
  }
  fetch(C.steps || 'steps.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(start);
})();
