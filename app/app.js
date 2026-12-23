/* App del entregable — Jugo Morado Japonés. Todos los textos vienen de i18n/<lang>.json */
(function () {
  var LANG = window.APP_LANG || 'es';
  var MODE = window.APP_MODE || 'main';            // 'main' | 'prostata'
  var BASE = window.APP_BASE || './';
  var K = 'jmj_' + LANG + '_';
  var T, el = document.getElementById('app');
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(K + k)); return v == null ? d : v; } catch (e) { return d; } }
  function set(k, v) { localStorage.setItem(K + k, JSON.stringify(v)); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return {'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]; }); }
  function h(s) { el.innerHTML = s; window.scrollTo(0, 0); }

  function header(title) {
    return '<header class="top"><div class="logo">🥤 <b>' + esc(MODE === 'prostata' ? T.prostata.brand : (T.extras && T.extras[MODE] ? T.extras[MODE].brand : T.brand_short)) + '</b></div>' +
      (title ? '<h1>' + esc(title) + '</h1>' : '') + '</header>';
  }
  function nav(active) {
    if (MODE !== 'main') return '';
    var items = [['inicio', '🏠', T.nav.home], ['receta', '🥤', T.nav.recipe], ['plan', '📅', T.nav.plan], ['mas', '☰', T.nav.more]];
    return '<nav class="tabs">' + items.map(function (i) {
      return '<a href="#' + i[0] + '" class="' + (active === i[0] ? 'on' : '') + '"><span>' + i[1] + '</span>' + esc(i[2]) + '</a>';
    }).join('') + '</nav>';
  }
  function foot() { return '<p class="disc">' + esc(T.disclaimer) + '</p>'; }

  function home() {
    var done = get('done', []), next = 1;
    while (done.indexOf(next) >= 0 && next < T.plan.days.length) next++;
    var pct = Math.round(done.length / T.plan.days.length * 100);
    h(header() + '<main><section class="hero"><img src="' + BASE + 'img/hero.webp" alt=""><div><h2>' + esc(T.home.hello) + '</h2><p>' + esc(T.home.intro) + '</p></div></section>' +
      '<a class="btn" href="#dia/' + next + '">' + esc(done.length ? T.home.continue : T.home.start) + ' ' + next + ' →</a>' +
      '<div class="prog"><div class="bar"><i style="width:' + pct + '%"></i></div><small>' + esc(T.home.progress) + ': ' + done.length + '/' + T.plan.days.length + ' ' + esc(T.home.days_done) + '</small></div>' +
      '<div class="grid">' + T.home.cards.map(function (c) {
        return '<a class="card" href="#' + c.id + '"><span class="ic">' + c.icon + '</span><b>' + esc(c.title) + '</b><small>' + esc(c.text) + '</small></a>';
      }).join('') + '</div>' + foot() + '</main>' + nav('inicio'));
  }

  function doseFor(w) { var s = T.recipe.scale; for (var i = 0; i < s.length; i++) if (w <= s[i].max) return s[i].ml; return s[s.length - 1].ml; }
  function recipe() {
    var w = get('weight', ''), r = T.recipe;
    h(header(r.title) + '<main><section class="box dose"><label>' + esc(r.weight_q) + '</label><div class="row"><input id="w" type="number" inputmode="numeric" min="40" max="250" value="' + esc(w) + '"><span>' + esc(r.weight_unit) + '</span><button id="calc" class="btn sm">' + esc(r.calc) + '</button></div>' +
      '<div id="dose" class="dosebox"' + (w ? '' : ' hidden') + '><small>' + esc(r.your_dose) + '</small><b id="ml">' + (w ? doseFor(+w) : '') + ' ' + esc(r.ml) + '</b><p>' + esc(r.dose_note) + '</p></div></section>' +
      '<img class="wide" src="' + BASE + 'img/receta.webp" alt="">' +
      '<section class="box"><h3>' + esc(r.ingredients_title) + '</h3><ul class="ing">' + r.ingredients.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="box"><h3>' + esc(r.steps_title) + '</h3><ol>' + r.steps.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ol></section>' +
      '<section class="box tip"><h3>' + esc(r.why_title) + '</h3><p>' + esc(r.why) + '</p></section>' + foot() + '</main>' + nav('receta'));
    document.getElementById('calc').onclick = function () {
      var v = +document.getElementById('w').value; if (!v) return; set('weight', v);
      document.getElementById('ml').textContent = doseFor(v) + ' ' + r.ml; document.getElementById('dose').hidden = false;
    };
  }

  function plan() {
    var done = get('done', []), p = T.plan, out = '';
    for (var wk = 0; wk < 3; wk++) {
      out += '<h3 class="wk">' + esc(p.weeks[wk]) + '</h3><div class="days">';
      for (var d = wk * 7 + 1; d <= Math.min(wk * 7 + 7, p.days.length); d++) {
        out += '<a href="#dia/' + d + '" class="day ' + (done.indexOf(d) >= 0 ? 'ok' : '') + '"><small>' + esc(p.day) + '</small><b>' + d + '</b></a>';
      }
      out += '</div>';
    }
    h(header(p.title) + '<main><p class="sub">' + esc(p.sub) + '</p>' + out + foot() + '</main>' + nav('plan'));
  }
  function day(n) {
    var p = T.plan, it = p.days[n - 1]; if (!it) return plan();
    var done = get('done', []), ok = done.indexOf(n) >= 0;
    h(header(p.day + ' ' + n) + '<main><section class="box dayc"><h2>' + esc(it.t) + '</h2><p>' + esc(it.d) + '</p></section>' +
      '<button id="mk" class="btn ' + (ok ? 'done' : '') + '">' + esc(ok ? p.done : p.mark) + '</button>' +
      '<a class="back" href="#plan">' + esc(p.back) + '</a>' + foot() + '</main>' + nav('plan'));
    document.getElementById('mk').onclick = function () {
      var d = get('done', []); var i = d.indexOf(n); if (i >= 0) d.splice(i, 1); else d.push(n); set('done', d);
      if (i < 0 && n < p.days.length) location.hash = '#dia/' + (n + 1); else day(n);
    };
  }
  function list(title, sub, items, key) {
    h(header(title) + '<main>' + (sub ? '<p class="sub">' + esc(sub) + '</p>' : '') + items.map(function (i) {
      return '<section class="box"><h3>' + esc(i.t || i.q) + '</h3><p>' + esc(i.d || i.a) + '</p></section>';
    }).join('') + foot() + '</main>' + nav(key || 'mas'));
  }
  function shopping() {
    var s = T.shopping, chk = get('shop', []);
    h(header(s.title) + '<main><p class="sub">' + esc(s.note) + '</p><ul class="shop">' + s.items.map(function (i, k) {
      return '<li data-k="' + k + '" class="' + (chk.indexOf(k) >= 0 ? 'x' : '') + '">' + esc(i) + '</li>';
    }).join('') + '</ul>' + foot() + '</main>' + nav('mas'));
    [].forEach.call(el.querySelectorAll('.shop li'), function (li) {
      li.onclick = function () { var k = +li.dataset.k, c = get('shop', []), i = c.indexOf(k); if (i >= 0) c.splice(i, 1); else c.push(k); set('shop', c); li.classList.toggle('x'); };
    });
  }
  function more() {
    h(header(T.nav.more) + '<main><div class="grid">' + T.home.cards.map(function (c) {
      return '<a class="card" href="#' + c.id + '"><span class="ic">' + c.icon + '</span><b>' + esc(c.title) + '</b><small>' + esc(c.text) + '</small></a>';
    }).join('') + '</div><button id="rs" class="link">' + esc(T.ui.reset) + '</button>' + foot() + '</main>' + nav('mas'));
    document.getElementById('rs').onclick = function () { if (confirm(T.ui.reset_q)) { set('done', []); set('shop', []); home(); location.hash = '#inicio'; } };
  }

  function prostata() {
    var P = T.prostata, done = get('pdone', []), days = '';
    for (var d = 1; d <= 14; d++) days += '<button class="day ' + (done.indexOf(d) >= 0 ? 'ok' : '') + '" data-d="' + d + '"><b>' + d + '</b></button>';
    h(header(P.title) + '<main><section class="hero"><img src="' + BASE + 'img/prostata.webp" alt=""><div><p>' + esc(P.intro) + '</p></div></section>' +
      '<section class="box"><h3>' + esc(P.recipe_title) + '</h3><ul class="ing">' + P.recipe.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul><ol>' + P.steps.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ol></section>' +
      '<section class="box"><h3>' + esc(P.habits_title) + '</h3><ul class="ing">' + P.habits.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="box"><h3>' + esc(P.days_title) + '</h3><p class="sub">' + esc(P.days_note) + '</p><div class="days">' + days + '</div></section>' +
      '<p class="disc warn">' + esc(P.warn) + '</p>' + foot() + '</main>');
    [].forEach.call(el.querySelectorAll('.days .day'), function (b) {
      b.onclick = function () { var d = +b.dataset.d, c = get('pdone', []), i = c.indexOf(d); if (i >= 0) c.splice(i, 1); else c.push(d); set('pdone', c); b.classList.toggle('ok'); };
    });
  }

  function extra() {
    var X = T.extras[MODE];
    h(header(X.title) + '<main><section class="box tip"><p>' + esc(X.intro) + '</p></section>' + X.sections.map(function (s) {
      return '<h3 class="wk">' + esc(s.title) + '</h3>' + s.items.map(function (i) {
        return '<section class="box"><h3>' + esc(i.t) + '</h3><p>' + esc(i.d) + '</p></section>';
      }).join('');
    }).join('') + (X.warn ? '<p class="disc warn">' + esc(X.warn) + '</p>' : '') + foot() + '</main>');
  }

  function route() {
    if (MODE === 'prostata') return prostata();
    if (T.extras && T.extras[MODE]) return extra();
    var r = (location.hash || '#inicio').slice(1).split('/');
    switch (r[0]) {
      case 'receta': return recipe();
      case 'plan': return plan();
      case 'dia': return day(+r[1]);
      case 'variantes': return list(T.variants.title, T.variants.sub, T.variants.items);
      case 'reglas': return list(T.rules.title, '', T.rules.items);
      case 'faq': return list(T.faq.title, '', T.faq.items);
      case 'compras': return shopping();
      case 'mas': return more();
      default: return home();
    }
  }
  fetch(BASE + 'i18n/' + LANG + '.json').then(function (r) { return r.json(); }).then(function (j) {
    T = j; document.documentElement.lang = j.lang; document.title = MODE === 'prostata' ? j.prostata.brand : (j.extras && j.extras[MODE] ? j.extras[MODE].brand : j.brand);
    window.addEventListener('hashchange', route); route();
  });
})();
