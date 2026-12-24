/* App del comprador — Japoński Fioletowy Mounjaro.
   Todos los textos vienen de i18n/<APP_LANG>.json. Modos: main | menu | sen | slodycze | soki | prostata.
   Datos del usuario: localStorage con prefijo jmj_<lang>_ (compatible con la versión anterior: done, pdone, weight). */
(function () {
  'use strict';
  var LANG = window.APP_LANG || 'pl';
  var MODE = window.APP_MODE || 'main';
  var BASE = window.APP_BASE || './';
  var K = 'jmj_' + LANG + '_';
  var T, el = document.getElementById('app');

  /* ---------- utils ---------- */
  function get(k, d) { try { var v = JSON.parse(localStorage.getItem(K + k)); return v == null ? d : v; } catch (e) { return d; } }
  function set(k, v) { try { localStorage.setItem(K + k, JSON.stringify(v)); } catch (e) {} }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function img(n) { return BASE + 'img/' + n + '.webp'; }
  function $(s) { return el.querySelector(s); }
  function $$(s) { return [].slice.call(el.querySelectorAll(s)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { d = d || new Date(); return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function addDays(s, n) { var d = new Date(s + 'T12:00:00'); d.setDate(d.getDate() + n); return ymd(d); }
  function toggle(key, v) { var a = get(key, []), i = a.indexOf(v); if (i >= 0) a.splice(i, 1); else a.push(v); set(key, a); return i < 0; }
  function fmtDate(s) { var p = s.split('-'); return p[2] + '.' + p[1] + '.' + p[0]; }
  function clip(s, n) { if (s.length <= n) return s; var c = s.slice(0, n); return c.slice(0, c.lastIndexOf(' ')).replace(/[,.:;–-]+$/, '') + '…'; }
  function num(v) { return Math.round(v * 10) / 10; }
  function fmtNum(v) { return String(num(v)).replace('.', ','); }
  function render(html, tabs) {
    el.className = tabs ? '' : 'noTabs';
    el.innerHTML = '<div class="view">' + html + '</div>' + (tabs || '');
    window.scrollTo(0, 0);
  }
  var toastT;
  function toast(msg) {
    var t = document.getElementById('toast');
    if (!t) { t = document.createElement('div'); t.id = 'toast'; t.className = 'toast'; document.body.appendChild(t); }
    t.textContent = msg; t.classList.add('on'); clearTimeout(toastT); toastT = setTimeout(function () { t.classList.remove('on'); }, 1800);
  }
  function confetti() {
    var c = document.createElement('div'), cols = ['#7c4cab', '#9c2257', '#cdb8e6', '#c0392b', '#ffffff'];
    c.className = 'confetti';
    for (var i = 0; i < 40; i++) {
      var p = document.createElement('i');
      p.style.left = Math.random() * 100 + '%'; p.style.background = cols[i % cols.length];
      p.style.animationDelay = Math.random() * .5 + 's'; p.style.animationDuration = 1.2 + Math.random() * 1 + 's';
      c.appendChild(p);
    }
    document.body.appendChild(c); setTimeout(function () { c.remove(); }, 2800);
  }

  /* ---------- icons (inline SVG, sin texto) ---------- */
  var IC = {
    home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
    cup: '<path d="M6 3h12l-1.6 16.2A2 2 0 0 1 14.4 21H9.6a2 2 0 0 1-2-1.8z"/><path d="M6.6 9h10.8"/>',
    cal: '<rect x="3" y="4.5" width="18" height="16.5" rx="2.5"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/><path d="m8.5 15 2.2 2.2L15.5 13"/>',
    chart: '<path d="M3 3v18h18"/><path d="m7 14 4-4 3 3 5-6"/>',
    grid: '<rect x="3.5" y="3.5" width="7" height="7" rx="2"/><rect x="13.5" y="3.5" width="7" height="7" rx="2"/><rect x="3.5" y="13.5" width="7" height="7" rx="2"/><rect x="13.5" y="13.5" width="7" height="7" rx="2"/>',
    bowl: '<path d="M3 11h18a9 9 0 0 1-18 0z"/><path d="M8 7c0-2 2-2 2-4M13 7c0-2 2-2 2-4"/>',
    grape: '<circle cx="9" cy="10" r="2.6"/><circle cx="15" cy="10" r="2.6"/><circle cx="12" cy="14.5" r="2.6"/><circle cx="9" cy="19" r="2.2"/><circle cx="15" cy="19" r="2.2"/><path d="M12 7.5V3l3 1"/>',
    cart: '<path d="M3 4h2.5l2.2 11h10.6L21 7H6.4"/><circle cx="9" cy="19.5" r="1.5"/><circle cx="17" cy="19.5" r="1.5"/>',
    fan: '<path d="M12 20a8 8 0 1 1 0-16 8 8 0 0 1 0 16z"/><path d="M12 4v16M4.5 9.5c3 2 12 2 15 0M4.5 14.5c3-2 12-2 15 0"/>',
    tea: '<path d="M4 9h13v5a6 6 0 0 1-6 6h-1a6 6 0 0 1-6-6z"/><path d="M17 11h1.5a2.5 2.5 0 0 1 0 5H16M8 2.5c0 2 1.5 2 1.5 4M12 2.5c0 2 1.5 2 1.5 4"/>',
    bell: '<path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
    help: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.7.3-1 .9-1 1.7v.5"/><circle cx="12" cy="17.2" r=".6" fill="currentColor"/>',
    back: '<path d="m15 18-6-6 6-6"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    heart: '<path d="M12 20s-7.5-4.6-9.2-9.3C1.6 7.2 4 4 7.3 4c2 0 3.6 1.2 4.7 2.8C13.1 5.2 14.7 4 16.7 4 20 4 22.4 7.2 21.2 10.7 19.5 15.4 12 20 12 20z"/>',
    check: '<path d="m5 12.5 4.5 4.5L19 7.5"/>',
    flame: '<path d="M12 21c-4 0-7-2.8-7-6.6 0-3.4 2.6-5.4 4-8.4.6 2 1.6 3.2 3 3.8C12 6.4 13.4 4.4 15 3c.3 3.8 4 5.7 4 11.2C19 18.1 16 21 12 21z"/>',
    moon: '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'
  };
  function ic(n, extra) { return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>' + IC[n] + '</svg>'; }
  var CARD_IC = { sok: 'cup', plan: 'cal', postepy: 'chart', przepisy: 'bowl', wersje: 'grape', zakupy: 'cart', zasady: 'fan', kenji: 'tea', przypomnienie: 'bell', faq: 'help' };

  /* ---------- shared blocks ---------- */
  function foot() { return '<div class="foot"><div class="seal">' + esc(T.kanji) + '</div><p>' + esc(T.disclaimer) + '</p></div>'; }
  function brandline(txt) { return '<div class="brandline"><span class="dot"></span>' + esc(txt) + '</div>'; }
  function backLink(href, label) { return '<a class="backbtn" href="' + href + '">' + ic('back', ' width="16" height="16"') + esc(label) + '</a>'; }
  function topbar(o) { // o: {back, backLabel, kicker, title, sub}
    return '<header class="top"><div class="row1">' + (o.back ? backLink(o.back, o.backLabel || T.ui.back) : brandline(T.brand_short)) +
      '<div class="seal" style="width:36px;height:36px;font-size:18px;border-radius:8px">' + esc(T.kanji) + '</div></div>' +
      (o.kicker ? '<div class="kicker">' + esc(o.kicker) + '</div>' : '') + '<h1>' + esc(o.title) + '</h1>' + (o.sub ? '<p>' + esc(o.sub) + '</p>' : '') + '</header>';
  }
  function hero(o) { // o: {img, kicker, title, lead, back, backLabel, right, sm, vk}
    return '<header class="hero' + (o.sm ? ' sm' : '') + (o.tall ? ' tall' : '') + '"><img src="' + img(o.img) + '" alt="" fetchpriority="high">' +
      '<div class="bar">' + (o.back ? backLink(o.back, o.backLabel || T.ui.back) : brandline(T.brand_short)) + (o.right || '<div class="seal">' + esc(T.kanji) + '</div>') + '</div>' +
      (o.vk ? '<div class="vk">' + esc(o.vk) + '</div>' : '') +
      (o.kicker ? '<div class="kicker">' + esc(o.kicker) + '</div>' : '') + '<h1>' + esc(o.title) + '</h1>' + (o.lead ? '<p class="lead">' + esc(o.lead) + '</p>' : '') + '</header>';
  }
  function sec(title, small) { return '<div class="sec"><h2>' + esc(title) + '</h2>' + (small ? '<small>' + esc(small) + '</small>' : '') + '</div>'; }
  function ringSvg(pct, color, track) {
    var r = 42, c = 2 * Math.PI * r;
    return '<svg viewBox="0 0 100 100"><circle cx="50" cy="50" r="' + r + '" fill="none" stroke="' + (track || '#ece3f5') + '" stroke-width="8"/>' +
      '<circle cx="50" cy="50" r="' + r + '" fill="none" stroke="' + (color || '#7c4cab') + '" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + c + '" stroke-dashoffset="' + (c * (1 - pct)) + '" style="transition:stroke-dashoffset .8s"/></svg>';
  }
  function bindChecks(selector, key, onChange) {
    $$(selector).forEach(function (li) {
      li.addEventListener('click', function (e) {
        if (e.target.closest('.del')) return;
        var v = li.getAttribute('data-k'); toggle(key, v); li.classList.toggle('x'); if (onChange) onChange();
      });
    });
  }
  function chkList(items, key, prefix) {
    var c = get(key, []);
    return '<ul class="chk">' + items.map(function (t, i) {
      var k = (prefix || '') + i;
      return '<li data-k="' + esc(k) + '" class="' + (c.indexOf(k) >= 0 ? 'x' : '') + '"><span class="bx"></span><span class="t">' + esc(t) + '</span></li>';
    }).join('') + '</ul>';
  }
  function recipeDetail(r, o) { // o: {back, backLabel, favKey, idx, extraBtn}
    var favs = o.favKey ? get(o.favKey, []) : [], isFav = favs.indexOf(o.idx) >= 0;
    var right = o.favKey ? '<button class="heart' + (isFav ? ' on' : '') + '" id="fav" aria-label="' + esc(T.ui.fav_add) + '">' + ic('heart', isFav ? ' fill="currentColor"' : '') + '</button>' : null;
    return hero({ img: r.img, back: o.back, backLabel: o.backLabel, title: r.t, kicker: (r.time ? r.time + ' ' + T.ui.min : o.kicker || ''), right: right, sm: true }) +
      '<main class="lift">' +
      (r.d && !r.ing ? '<section class="card"><p>' + esc(r.d) + '</p></section>' : '') +
      (r.ing ? '<section class="card"><span class="label">' + esc(T.ui.ingredients) + '</span><ul class="ing check">' + r.ing.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul></section>' : '') +
      (r.steps ? '<section class="card"><span class="label">' + esc(T.ui.steps) + '</span><ol class="steps">' + r.steps.map(function (x) { return '<li><span>' + esc(x) + '</span></li>'; }).join('') + '</ol></section>' : '') +
      (r.d && r.ing ? '<section class="card soft"><p>' + esc(r.d) + '</p></section>' : '') +
      (r.tip ? '<section class="card dark"><span class="label">' + esc(T.ui.tip) + '</span><p style="font-family:var(--serif);font-size:19px;font-style:italic">' + esc(r.tip) + '</p></section>' : '') +
      (o.extraBtn || '') + foot() + '</main>';
  }
  function bindRecipe(favKey, idx) {
    $$('.ing.check li').forEach(function (li) { li.onclick = function () { li.classList.toggle('x'); }; });
    var f = document.getElementById('fav');
    if (f && favKey) f.onclick = function () {
      var on = toggle(favKey, idx); f.classList.toggle('on', on);
      f.innerHTML = ic('heart', on ? ' fill="currentColor"' : ''); toast(on ? T.ui.fav_on : T.ui.favorite);
    };
  }

  /* =====================================================================
     MAIN APP
     ===================================================================== */
  function tabs(active) {
    var items = [['start', 'home', T.nav.home], ['sok', 'cup', T.nav.juice], ['plan', 'cal', T.nav.plan], ['postepy', 'chart', T.nav.progress], ['wiecej', 'grid', T.nav.more]];
    return '<nav class="tabs"><div class="in">' + items.map(function (i) {
      return '<a href="#' + i[0] + '" class="' + (active === i[0] ? 'on' : '') + '">' + ic(i[1]) + esc(i[2]) + '</a>';
    }).join('') + '</div></nav>';
  }
  function planState() {
    var done = get('done', []).map(Number), n = T.plan.days.length, next = 1;
    while (done.indexOf(next) >= 0 && next <= n) next++;
    return { done: done, n: n, next: next > n ? 0 : next, pct: done.length / n };
  }
  function glassState() {
    var g = get('glass', []), today = ymd(), d = g.indexOf(today) >= 0 ? today : addDays(today, -1), s = 0;
    while (g.indexOf(d) >= 0) { s++; d = addDays(d, -1); }
    var best = get('glass_best', 0); if (s > best) { best = s; set('glass_best', s); }
    return { list: g, today: g.indexOf(today) >= 0, streak: s, best: best };
  }
  function weights() { return get('log', []).slice().sort(function (a, b) { return a.d < b.d ? -1 : 1; }); }
  function migrate() {
    // versión anterior guardaba solo el peso para la dosis
    if (!get('migrated', false)) { var w = get('weight', null); if (w && !get('log', []).length) set('log', [{ d: ymd(), w: +w }]); set('migrated', true); }
  }
  function greet() { var h = new Date().getHours(); return h < 11 ? T.home.greet_morning : h < 18 ? T.home.greet_day : T.home.greet_evening; }
  function juiceTime() { var t = get('dinner', ''); if (!t) return ''; var p = t.split(':'), m = (+p[0]) * 60 + (+p[1]) - 30; if (m < 0) m += 1440; return pad(Math.floor(m / 60)) + ':' + pad(m % 60); }

  function home() {
    var P = planState(), G = glassState(), H = T.home, W = weights(), day = P.next || P.n;
    var msgIdx = Math.max(0, Math.min(T.kenji.messages.length - 1, (P.next || P.n) - 1));
    var wk = '', today = ymd();
    for (var i = 6; i >= 0; i--) {
      var d = addDays(today, -i), dt = new Date(d + 'T12:00:00');
      wk += '<span class="' + (G.list.indexOf(d) >= 0 ? 'on' : '') + (i === 0 ? ' t' : '') + '">' + dt.getDate() + '</span>';
    }
    var jt = juiceTime();
    var html = hero({ img: 'kenji', tall: true, kicker: greet(), title: T.brand, lead: H.intro, vk: T.vk }) +
      '<main class="lift">' +
      // today task
      '<section class="card"><span class="label">' + esc(H.today_title) + '</span>' +
      (P.next ? '<a class="today" href="#dzien/' + day + '" style="text-decoration:none"><div class="num"><small>' + esc(H.day_label) + '</small><b>' + day + '</b></div><div><h3>' + esc(T.plan.days[day - 1].t) + '</h3><p class="small muted">' + esc(clip(T.plan.days[day - 1].d, 80)) + '</p></div></a>'
        : '<p>' + esc(H.plan_done) + '</p>') +
      '<div class="prog"><i style="width:' + Math.round(P.pct * 100) + '%"></i></div><small class="muted">' + esc(H.progress) + ': ' + P.done.length + '/' + P.n + ' ' + esc(H.days_done) + '</small>' +
      (P.next ? '<a class="btn" style="margin-top:14px" href="#dzien/' + day + '">' + esc(H.open_day) + ' ' + day + ' →</a>' : '') + '</section>' +
      // glass + streak
      '<section class="card dark"><div class="glass"><div class="cup">' + ic('cup') + '</div><div><span class="label">' + esc(H.glass_title) + '</span><p style="font-weight:600">' + esc(G.today ? H.glass_done : H.glass_q) + '</p></div></div>' +
      '<div class="week7">' + wk + '</div>' +
      '<div class="streak"><div><b>' + G.streak + '</b><small>' + esc(H.streak) + '</small></div><div><b>' + G.best + '</b><small>' + esc(H.streak_best) + '</small></div></div>' +
      (G.today ? '' : '<button class="btn light" id="glassBtn" style="margin-top:14px">' + ic('check', ' width="18" height="18"') + esc(H.glass_btn) + '</button>') + '</section>' +
      (jt ? '<a class="card remind" href="#przypomnienie"><div class="ic">' + ic('bell', ' width="22" height="22"') + '</div><div><small class="muted">' + esc(T.reminder.card) + '</small><br><b>' + jt + '</b></div></a>' : '') +
      // kenji
      '<section class="card quote"><div class="k">' + esc(T.kanji) + '</div><div class="who"><img src="' + img('kenji-face') + '" alt=""><div><span class="label" style="margin:0">' + esc(H.kenji_title) + '</span><small class="muted">' + esc(T.by) + '</small></div></div><blockquote>„' + esc(T.kenji.messages[msgIdx]) + '”</blockquote></section>' +
      // weight
      '<a class="card" href="#postepy" style="display:block;text-decoration:none"><span class="label">' + esc(H.weight_card) + '</span>' +
      (W.length ? (function () {
        var a = W[0].w, b = W[W.length - 1].w, ch = num(b - a);
        return '<div class="stats"><div class="stat"><small>' + esc(T.progress.start) + '</small><b>' + fmtNum(a) + '</b></div><div class="stat"><small>' + esc(T.progress.now) + '</small><b>' + fmtNum(b) + '</b></div><div class="stat"><small>' + esc(T.progress.change) + '</small><b class="' + (ch < 0 ? 'down' : '') + '">' + (ch > 0 ? '+' : '') + fmtNum(ch) + '</b></div></div>';
      })() : '<p class="muted">' + esc(H.weight_none) + ' →</p>') + '</a>' +
      sec(H.sections) + tilesHtml() +
      '<section class="card soft" style="margin-top:14px"><h3>' + esc(T.ui.install_title) + '</h3><p class="small">' + esc(T.ui.install_text) + '</p></section>' +
      foot() + '</main>';
    render(html, tabs('start'));
    var b = document.getElementById('glassBtn');
    if (b) b.onclick = function () { var g = get('glass', []); if (g.indexOf(ymd()) < 0) g.push(ymd()); set('glass', g); confetti(); home(); };
    maybeNotify();
  }
  function tilesHtml() {
    return '<div class="tiles">' + T.cards.map(function (c) {
      return '<a class="tile" href="#' + c.id + '"><span class="ic">' + ic(CARD_IC[c.id] || 'grid') + '</span><b>' + esc(c.title) + '</b><small>' + esc(c.text) + '</small></a>';
    }).join('') + '</div>';
  }

  function doseFor(w) { var s = T.juice.scale; for (var i = 0; i < s.length; i++) if (w <= s[i].max) return s[i].ml; return s[s.length - 1].ml; }
  function juice() {
    var J = T.juice, W = weights(), w = W.length ? W[W.length - 1].w : '';
    var html = hero({ img: 'glass', kicker: J.kicker, title: J.title, lead: J.intro, sm: false }) +
      '<main class="lift">' +
      '<section class="card dose"><span class="label">' + esc(J.dose_title) + '</span><h3>' + esc(J.weight_q) + '</h3><div class="row"><input id="w" class="inp" type="number" inputmode="decimal" min="40" max="250" placeholder="' + esc(T.ui.kg) + '" value="' + esc(w) + '"><button id="calc" class="btn sm">' + esc(J.calc) + '</button></div>' +
      '<div id="dose" class="dosebox' + (w ? '' : ' hidden') + '"><small>' + esc(J.your_dose) + '</small><b id="ml">' + (w ? doseFor(+w) : '') + ' ' + esc(T.ui.ml) + '</b><p>' + esc(J.dose_note) + '</p></div></section>' +
      '<section class="card flush"><img class="photo sq" src="' + img('ingredients') + '" alt="" loading="lazy"><div class="pad"><span class="label">' + esc(J.ingredients_title) + '</span><ul class="ing">' + J.ingredients.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></div></section>' +
      '<section class="card flush"><img class="photo" src="' + img('prep') + '" alt="" loading="lazy"><div class="pad"><span class="label">' + esc(J.steps_title) + '</span><ol class="steps">' + J.steps.map(function (s) { return '<li><b>' + esc(s.t) + '</b><span>' + esc(s.d) + '</span></li>'; }).join('') + '</ol></div></section>' +
      '<section class="card"><span class="label">' + esc(J.timer_title) + '</span><div class="timer"><div class="ring" id="ring">' + ringSvg(0) + '<b id="tsec">60</b></div><div style="flex:1"><button class="btn sm" id="tbtn">' + esc(J.timer_btn) + '</button><p class="small muted" id="tmsg" style="margin-top:8px"></p></div></div></section>' +
      '<section class="card flush"><img class="photo" src="' + img('evening') + '" alt="" loading="lazy"><div class="pad"><span class="label">' + esc(J.when_title) + '</span><ul class="timeline">' + J.when.map(function (s, i) { return '<li class="' + (i === 2 ? 'hl' : '') + '"><span class="h">' + esc(s.h) + '</span><span>' + esc(s.d) + '</span></li>'; }).join('') + '</ul></div></section>' +
      '<section class="card dark"><span class="label">' + esc(J.why_title) + '</span><p>' + esc(J.why) + '</p></section>' +
      '<section class="card"><span class="label">' + esc(J.tips_title) + '</span><ul class="tips">' + J.tips.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul></section>' +
      '<a class="btn ghost" href="#wersje">' + esc(T.variants.title) + ' →</a>' +
      foot() + '</main>';
    render(html, tabs('sok'));
    $('#calc').onclick = function () {
      var v = parseFloat(String($('#w').value).replace(',', '.')); if (!v) return;
      $('#ml').textContent = doseFor(v) + ' ' + T.ui.ml; $('#dose').classList.remove('hidden');
    };
    var timer;
    $('#tbtn').onclick = function () {
      clearInterval(timer); var s = 60, c = 2 * Math.PI * 42, circ = $('#ring').querySelectorAll('circle')[1];
      $('#tmsg').textContent = '';
      timer = setInterval(function () {
        s--; var t = $('#tsec'); if (!t) return clearInterval(timer);
        t.textContent = s; circ.setAttribute('stroke-dashoffset', c * (s / 60));
        if (s <= 0) { clearInterval(timer); $('#tmsg').textContent = T.juice.timer_done; if (navigator.vibrate) navigator.vibrate([200, 100, 200]); }
      }, 1000);
      circ.setAttribute('stroke-dashoffset', c);
    };
  }

  function plan() {
    var P = planState(), p = T.plan, out = '';
    for (var wk = 0; wk < 3; wk++) {
      out += '<h3 class="wk">' + esc(p.weeks[wk]) + '</h3><div class="days">';
      for (var d = wk * 7 + 1; d <= Math.min(wk * 7 + 7, P.n); d++) {
        out += '<a href="#dzien/' + d + '" class="day' + (P.done.indexOf(d) >= 0 ? ' ok' : '') + (d === P.next ? ' cur' : '') + '"><small>' + esc(p.day) + '</small><b>' + d + '</b></a>';
      }
      out += '</div>';
    }
    var G = glassState();
    var html = topbar({ title: p.title, sub: p.sub }) +
      '<main class="lift"><section class="card"><div class="ringbig"><div class="ring">' + ringSvg(P.pct, '#9c2257') + '<b>' + P.done.length + '<small>/' + P.n + '</small></b></div>' +
      '<div><span class="label">' + esc(T.home.progress) + '</span><p style="font-size:15px">' + Math.round(P.pct * 100) + '% · ' + G.streak + ' ' + esc(T.home.streak) + '</p>' +
      (P.next ? '<a class="btn sm" style="margin-top:10px" href="#dzien/' + P.next + '">' + esc(p.day) + ' ' + P.next + ' →</a>' : '') + '</div></div></section>' +
      out + foot() + '</main>';
    render(html, tabs('plan'));
  }
  function day(n) {
    var p = T.plan, it = p.days[n - 1]; if (!it) return plan();
    var done = get('done', []).map(Number), ok = done.indexOf(n) >= 0;
    var msg = T.kenji.messages[n - 1] || '';
    var html = '<header class="top" style="padding-bottom:40px"><div class="row1">' + backLink('#plan', p.title) + '<div class="seal" style="width:36px;height:36px;font-size:18px;border-radius:8px">' + esc(T.kanji) + '</div></div>' +
      '<div class="dayhero"><div class="kicker">' + esc(p.day) + '</div><div class="big">' + n + '</div><div class="k">' + esc(p.weeks[Math.floor((n - 1) / 7)]) + '</div></div></header>' +
      '<main class="lift"><section class="card task"><h2>' + esc(it.t) + '</h2><p>' + esc(it.d) + '</p></section>' +
      (msg ? '<section class="card quote"><div class="k">' + esc(T.kanji) + '</div><div class="who"><img src="' + img('kenji-face') + '" alt=""><span class="label" style="margin:0">' + esc(T.home.kenji_title) + '</span></div><blockquote>„' + esc(msg) + '”</blockquote></section>' : '') +
      '<button id="mk" class="btn' + (ok ? ' ok' : '') + '">' + esc(ok ? p.done : p.mark) + '</button>' +
      '<div class="pager">' + (n > 1 ? '<a href="#dzien/' + (n - 1) + '">← ' + esc(p.prev) + '</a>' : '<span></span>') + (n < p.days.length ? '<a href="#dzien/' + (n + 1) + '">' + esc(p.next) + ' →</a>' : '<span></span>') + '</div>' +
      foot() + '</main>';
    render(html, tabs('plan'));
    $('#mk').onclick = function () {
      var d = get('done', []).map(Number), i = d.indexOf(n);
      if (i >= 0) d.splice(i, 1); else d.push(n); set('done', d);
      if (i < 0) {
        confetti();
        if (d.length >= p.days.length) { toast(p.complete_title); setTimeout(function () { location.hash = '#postepy'; }, 1300); }
        else if (n < p.days.length) setTimeout(function () { location.hash = '#plan'; }, 900);
        else day(n);
      } else day(n);
    };
  }

  /* ---- progress: weight & waist ---- */
  var chartMode = 'w';
  function chart(list, key) {
    var pts = list.filter(function (e) { return e[key] > 0; });
    if (pts.length < 2) return '<p class="small muted" style="margin-top:10px">' + esc(pts.length ? T.progress.one_point : T.progress.empty) + '</p>';
    var Wd = 340, Hd = 170, pl = 34, pr = 12, pt = 14, pb = 26;
    var vals = pts.map(function (e) { return e[key]; }), goal = key === 'w' ? +get('goal', 0) : 0;
    var mn = Math.min.apply(null, vals.concat(goal ? [goal] : [])), mx = Math.max.apply(null, vals.concat(goal ? [goal] : []));
    if (mx - mn < 2) { mx += 1; mn -= 1; }
    var pad_ = (mx - mn) * .12; mn -= pad_; mx += pad_;
    var t0 = new Date(pts[0].d).getTime(), t1 = new Date(pts[pts.length - 1].d).getTime(), span = Math.max(1, t1 - t0);
    function X(e) { return pl + (Wd - pl - pr) * ((new Date(e.d).getTime() - t0) / span); }
    function Y(v) { return pt + (Hd - pt - pb) * (1 - (v - mn) / (mx - mn)); }
    var line = pts.map(function (e, i) { return (i ? 'L' : 'M') + X(e).toFixed(1) + ' ' + Y(e[key]).toFixed(1); }).join(' ');
    var area = line + ' L' + X(pts[pts.length - 1]).toFixed(1) + ' ' + (Hd - pb) + ' L' + pl + ' ' + (Hd - pb) + ' Z';
    var grid = '';
    for (var g = 0; g <= 3; g++) { var v = mn + (mx - mn) * g / 3, y = Y(v); grid += '<line x1="' + pl + '" x2="' + (Wd - pr) + '" y1="' + y.toFixed(1) + '" y2="' + y.toFixed(1) + '" stroke="#ebe2f1" stroke-dasharray="3 4"/><text x="' + (pl - 6) + '" y="' + (y + 4).toFixed(1) + '" text-anchor="end" font-size="10" fill="#7b6e86">' + Math.round(v) + '</text>'; }
    var gl = goal ? '<line x1="' + pl + '" x2="' + (Wd - pr) + '" y1="' + Y(goal).toFixed(1) + '" y2="' + Y(goal).toFixed(1) + '" stroke="#c0392b" stroke-width="1.2" stroke-dasharray="6 4"/><text x="' + (Wd - pr) + '" y="' + (Y(goal) - 5).toFixed(1) + '" text-anchor="end" font-size="10" fill="#c0392b">' + esc(T.progress.goal_title) + ' ' + fmtNum(goal) + '</text>' : '';
    var dots = pts.map(function (e, i) { var last = i === pts.length - 1; return '<circle cx="' + X(e).toFixed(1) + '" cy="' + Y(e[key]).toFixed(1) + '" r="' + (last ? 5 : 3.5) + '" fill="' + (last ? '#9c2257' : '#fff') + '" stroke="#7c4cab" stroke-width="2"/>'; }).join('');
    var lbl = '<text x="' + pl + '" y="' + (Hd - 6) + '" font-size="10" fill="#7b6e86">' + fmtDate(pts[0].d).slice(0, 5) + '</text><text x="' + (Wd - pr) + '" y="' + (Hd - 6) + '" text-anchor="end" font-size="10" fill="#7b6e86">' + fmtDate(pts[pts.length - 1].d).slice(0, 5) + '</text>';
    return '<svg class="chart" viewBox="0 0 ' + Wd + ' ' + Hd + '" role="img"><defs><linearGradient id="ga" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7c4cab" stop-opacity=".28"/><stop offset="1" stop-color="#7c4cab" stop-opacity="0"/></linearGradient></defs>' + grid + gl + '<path d="' + area + '" fill="url(#ga)"/><path d="' + line + '" fill="none" stroke="#7c4cab" stroke-width="2.5" stroke-linejoin="round" stroke-linecap="round"/>' + dots + lbl + '</svg>';
  }
  function progress() {
    var P = T.progress, L = weights(), goal = get('goal', '');
    var last = L.length ? L[L.length - 1] : null, first = L.length ? L[0] : null;
    var stats = '';
    if (L.length) {
      var key = chartMode, f = L.filter(function (e) { return e[key] > 0; });
      if (f.length) {
        var a = f[0][key], b = f[f.length - 1][key], ch = num(b - a), unit = key === 'w' ? T.ui.kg : T.ui.cm;
        var third = key === 'w' && goal ? (b <= goal ? '<div class="stat"><small>' + esc(P.to_goal) + '</small><b class="down">✓</b></div>' : '<div class="stat"><small>' + esc(P.to_goal) + '</small><b>' + fmtNum(b - goal) + '</b></div>')
          : '<div class="stat"><small>' + esc(P.change) + '</small><b class="' + (ch < 0 ? 'down' : '') + '">' + (ch > 0 ? '+' : '') + fmtNum(ch) + '</b></div>';
        stats = '<div class="stats" style="margin-top:12px"><div class="stat"><small>' + esc(P.start) + '</small><b>' + fmtNum(a) + '</b></div><div class="stat"><small>' + esc(P.now) + ' · ' + unit + '</small><b>' + fmtNum(b) + '</b></div>' + third + '</div>';
        if (key === 'w' && goal && b <= goal) stats += '<p class="note">' + esc(P.goal_reached) + '</p>';
      }
    }
    var html = topbar({ title: P.title, sub: P.sub }) +
      '<main class="lift">' +
      '<section class="card"><div style="display:flex;justify-content:space-between;align-items:center"><span class="label" style="margin:0">' + esc(chartMode === 'w' ? P.chart_weight : P.chart_waist) + '</span><div class="seg"><button data-m="w" class="' + (chartMode === 'w' ? 'on' : '') + '">' + esc(P.chart_weight) + '</button><button data-m="c" class="' + (chartMode === 'c' ? 'on' : '') + '">' + esc(P.chart_waist) + '</button></div></div>' +
      stats + chart(L, chartMode) + '</section>' +
      '<section class="card"><span class="label">' + esc(P.form_title) + '</span><div class="form">' +
      '<div class="full"><label for="fd">' + esc(P.date) + '</label><input id="fd" class="inp sm" type="date" value="' + ymd() + '" max="' + ymd() + '"></div>' +
      '<div><label for="fw">' + esc(P.weight) + '</label><input id="fw" class="inp sm" type="number" inputmode="decimal" step="0.1" placeholder="' + (last ? fmtNum(last.w) : '85') + '"></div>' +
      '<div><label for="fc">' + esc(P.waist) + '</label><input id="fc" class="inp sm" type="number" inputmode="decimal" step="0.5" placeholder="' + (last && last.c ? fmtNum(last.c) : '100') + '"></div>' +
      '<div class="full"><button class="btn" id="fs">' + esc(P.save) + '</button></div></div></section>' +
      '<section class="card"><span class="label">' + esc(P.goal_title) + '</span><div class="form"><div class="full"><label for="fg">' + esc(P.goal_label) + '</label><div style="display:flex;gap:8px"><input id="fg" class="inp sm" type="number" inputmode="decimal" step="0.5" value="' + esc(goal) + '"><button class="btn sm" id="gs">' + esc(T.ui.save) + '</button></div></div></div></section>' +
      (L.length ? '<section class="card"><span class="label">' + esc(P.history) + '</span><ul class="hist">' + L.slice().reverse().map(function (e) {
        return '<li><span>' + fmtDate(e.d) + '</span><span><b>' + (e.w ? fmtNum(e.w) + ' ' + T.ui.kg : '–') + '</b>' + (e.c ? ' · ' + fmtNum(e.c) + ' ' + T.ui.cm : '') + '</span><button class="x" data-d="' + e.d + '" aria-label="' + esc(T.ui.delete) + '">×</button></li>';
      }).join('') + '</ul></section>' : '') +
      '<section class="card soft"><p class="small">' + esc(P.photo_tip) + '</p></section>' + foot() + '</main>';
    render(html, tabs('postepy'));
    $$('.seg button').forEach(function (b) { b.onclick = function () { chartMode = b.getAttribute('data-m'); progress(); }; });
    $('#fs').onclick = function () {
      var d = $('#fd').value || ymd(), w = parseFloat(String($('#fw').value).replace(',', '.')), c = parseFloat(String($('#fc').value).replace(',', '.'));
      if (!(w > 20) && !(c > 30)) { $('#fw').focus(); return; }
      var log = get('log', []).filter(function (e) { return e.d !== d; }), prev = get('log', []).filter(function (e) { return e.d === d; })[0] || {};
      log.push({ d: d, w: w > 20 ? num(w) : (prev.w || 0), c: c > 30 ? num(c) : (prev.c || 0) });
      set('log', log); toast(P.saved); progress();
    };
    $('#gs').onclick = function () { var g = parseFloat(String($('#fg').value).replace(',', '.')); set('goal', g > 20 ? num(g) : ''); toast(T.progress.saved); progress(); };
    $$('.hist .x').forEach(function (b) { b.onclick = function () { if (!confirm(P.delete_q)) return; var d = b.getAttribute('data-d'); set('log', get('log', []).filter(function (e) { return e.d !== d; })); progress(); }; });
  }

  function more() {
    var html = topbar({ title: T.nav.more, sub: T.home.intro }) +
      '<main class="lift">' + tilesHtml() +
      '<section class="card soft" style="margin-top:14px"><h3>' + esc(T.ui.install_title) + '</h3><p class="small">' + esc(T.ui.install_text) + '</p><p class="small muted" style="margin-top:6px">' + esc(T.ui.offline) + '</p></section>' +
      '<button id="rs" class="btn ghost" style="margin-top:6px">' + esc(T.ui.reset) + '</button>' + foot() + '</main>';
    render(html, tabs('wiecej'));
    $('#rs').onclick = function () {
      if (!confirm(T.ui.reset_q)) return;
      Object.keys(localStorage).forEach(function (k) { if (k.indexOf(K) === 0) localStorage.removeItem(k); });
      location.hash = '#start';
    };
  }
  function recipes() {
    var R = T.recipes;
    var html = topbar({ back: '#wiecej', backLabel: T.nav.more, title: R.title, sub: R.sub }) +
      '<main class="lift"><div class="tiles">' + R.items.map(function (r, i) {
        return '<a class="tile img" href="#przepis/' + i + '"><img src="' + img(r.img) + '" alt="" loading="lazy"><div class="tx"><span class="meta">' + ic('clock', ' width="13" height="13"') + r.time + ' ' + esc(T.ui.min) + '</span><b>' + esc(r.t) + '</b></div></a>';
      }).join('') + '</div>' + foot() + '</main>';
    render(html, tabs('wiecej'));
  }
  function recipe(i) {
    var r = T.recipes.items[i]; if (!r) return recipes();
    render(recipeDetail(r, { back: '#przepisy', backLabel: T.recipes.title, favKey: 'rfav', idx: i }), tabs('wiecej'));
    bindRecipe('rfav', i);
  }
  function variants() {
    var V = T.variants;
    var html = topbar({ back: '#sok', backLabel: T.nav.juice, title: V.title, sub: V.sub }) +
      '<main class="lift">' + V.items.map(function (v, i) {
        return '<section class="card flush" style="display:flex"><img src="' + img(v.img) + '" alt="" loading="lazy" style="width:112px;object-fit:cover;flex:none"><div class="pad"><span class="label">' + (i + 1) + ' / ' + V.items.length + '</span><h3>' + esc(v.t) + '</h3><p class="small">' + esc(v.d) + '</p></div></section>';
      }).join('') + foot() + '</main>';
    render(html, tabs('sok'));
  }
  function rules() {
    var R = T.rules;
    var html = hero({ img: 'kitchen', back: '#wiecej', backLabel: T.nav.more, title: R.title, lead: R.sub, sm: true }) +
      '<main class="lift"><section class="card">' + R.items.map(function (r) {
        return '<div class="rule"><div class="kj">' + esc(r.k) + '</div><div><b>' + esc(r.t) + '</b><span>' + esc(r.d) + '</span></div></div>';
      }).join('') + '</section>' + foot() + '</main>';
    render(html, tabs('wiecej'));
  }
  function shopping() {
    var S = T.shopping, custom = get('shop_custom', []), c = get('shop2', []);
    var html = topbar({ back: '#wiecej', backLabel: T.nav.more, title: S.title, sub: S.sub }) +
      '<main class="lift">' + S.groups.map(function (g, gi) {
        return '<section class="card"><span class="label">' + esc(g.t) + '</span>' + chkList(g.items, 'shop2', gi + '_') + '</section>';
      }).join('') +
      '<section class="card"><span class="label">' + esc(S.custom_title) + '</span><ul class="chk">' + custom.map(function (t, i) {
        var k = 'c_' + t; return '<li data-k="' + esc(k) + '" class="' + (c.indexOf(k) >= 0 ? 'x' : '') + '"><span class="bx"></span><span class="t">' + esc(t) + '</span><button class="del" data-i="' + i + '">×</button></li>';
      }).join('') + '</ul><div class="addrow"><input id="ci" class="inp sm" placeholder="' + esc(S.custom_ph) + '"><button class="btn sm" id="ca">' + esc(T.ui.add) + '</button></div></section>' +
      '<button class="btn ghost" id="clr">' + esc(S.clear) + '</button>' + foot() + '</main>';
    render(html, tabs('wiecej'));
    bindChecks('.chk li', 'shop2');
    $$('.del').forEach(function (b) { b.onclick = function () { var a = get('shop_custom', []); a.splice(+b.getAttribute('data-i'), 1); set('shop_custom', a); shopping(); }; });
    function add() { var v = $('#ci').value.trim(); if (!v) return; var a = get('shop_custom', []); a.push(v); set('shop_custom', a); shopping(); }
    $('#ca').onclick = add; $('#ci').onkeydown = function (e) { if (e.key === 'Enter') add(); };
    $('#clr').onclick = function () { set('shop2', []); shopping(); };
  }
  function kenji() {
    var Kj = T.kenji, P = planState(), cur = (P.next || P.n) - 1;
    var html = hero({ img: 'kenji', back: '#wiecej', backLabel: T.nav.more, title: Kj.title, lead: Kj.sub, sm: true }) +
      '<main class="lift"><section class="card">' + Kj.messages.map(function (m, i) {
        return '<div class="msg' + (i === cur ? ' cur' : '') + '"><span class="n">' + (i + 1) + '</span><div><p>„' + esc(m) + '”</p></div></div>';
      }).join('') + '<p class="small muted" style="text-align:right;margin-top:10px">' + esc(Kj.sign) + '</p></section>' + foot() + '</main>';
    render(html, tabs('wiecej'));
  }
  function faq() {
    var F = T.faq;
    var html = topbar({ back: '#wiecej', backLabel: T.nav.more, title: F.title }) +
      '<main class="lift"><section class="card">' + F.items.map(function (q, i) {
        return '<details class="acc"' + (i === 0 ? ' open' : '') + '><summary>' + esc(q.q) + '</summary><p>' + esc(q.a) + '</p></details>';
      }).join('') + '</section>' + foot() + '</main>';
    render(html, tabs('wiecej'));
  }

  /* ---- reminder ---- */
  function notifSupported() { return 'Notification' in window; }
  function showNotif(msg) {
    var opts = { body: msg, icon: BASE + 'img/icon-192.png', badge: BASE + 'img/icon-192.png', tag: 'jmj-juice' };
    if (navigator.serviceWorker && navigator.serviceWorker.ready) {
      navigator.serviceWorker.ready.then(function (r) { r.showNotification(T.brand_short, opts); }).catch(function () { try { new Notification(T.brand_short, opts); } catch (e) {} });
    } else { try { new Notification(T.brand_short, opts); } catch (e) {} }
  }
  function maybeNotify() {
    var jt = juiceTime(); if (!jt || !notifSupported() || Notification.permission !== 'granted') return;
    var now = new Date(), hm = pad(now.getHours()) + ':' + pad(now.getMinutes());
    if (hm >= jt && !glassState().today && get('notified', '') !== ymd()) { set('notified', ymd()); showNotif(T.reminder.notif_msg); }
  }
  function icsData() {
    var R = T.reminder, jt = juiceTime() || '18:30', d = ymd().replace(/-/g, ''), t = jt.replace(':', '') + '00';
    var lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//JMJ//PL', 'BEGIN:VEVENT', 'UID:jmj-' + Date.now() + '@app', 'DTSTAMP:' + d + 'T000000Z',
      'DTSTART:' + d + 'T' + t, 'DURATION:PT15M', 'RRULE:FREQ=DAILY;COUNT=21', 'SUMMARY:' + R.cal_event, 'DESCRIPTION:' + R.cal_desc,
      'BEGIN:VALARM', 'TRIGGER:PT0M', 'ACTION:DISPLAY', 'DESCRIPTION:' + R.cal_event, 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'];
    return 'data:text/calendar;charset=utf-8,' + encodeURIComponent(lines.join('\r\n'));
  }
  function reminder() {
    var R = T.reminder, dn = get('dinner', '19:00'), perm = notifSupported() ? Notification.permission : 'unsupported';
    var html = topbar({ back: '#wiecej', backLabel: T.nav.more, title: R.title, sub: R.sub }) +
      '<main class="lift">' +
      '<section class="card"><span class="label">' + esc(R.dinner_q) + '</span><div style="display:flex;gap:8px"><input id="dt" class="inp" type="time" value="' + esc(dn) + '"><button class="btn sm" id="ds">' + esc(R.save) + '</button></div>' +
      (juiceTime() ? '<div class="dosebox"><small>' + esc(R.card) + '</small><b>' + juiceTime() + '</b></div>' : '') + '</section>' +
      '<section class="card dark"><span class="label">' + esc(R.cal_title) + '</span><p>' + esc(R.cal_text) + '</p><a class="btn light" style="margin-top:14px" id="cal" download="' + esc(R.cal_file) + '" href="' + icsData() + '">' + ic('cal', ' width="18" height="18"') + esc(R.cal_btn) + '</a></section>' +
      '<section class="card"><span class="label">' + esc(R.notif_title) + '</span><p class="small">' + esc(R.notif_text) + '</p>' +
      (perm === 'granted' ? '<p class="note">' + ic('check', ' width="16" height="16"') + esc(R.notif_on) + '</p>'
        : perm === 'denied' ? '<p class="small muted" style="margin-top:8px">' + esc(R.notif_off) + '</p>'
        : perm === 'unsupported' ? '<p class="small muted" style="margin-top:8px">' + esc(R.notif_unsupported) + '</p>'
        : '<button class="btn ghost" style="margin-top:12px" id="nb">' + esc(R.notif_btn) + '</button>') + '</section>' +
      foot() + '</main>';
    render(html, tabs('wiecej'));
    $('#ds').onclick = function () { var v = $('#dt').value; if (!v) return; set('dinner', v); set('notified', ''); toast(R.saved); reminder(); };
    var nb = document.getElementById('nb');
    if (nb) nb.onclick = function () {
      Notification.requestPermission().then(function (p) { if (p === 'granted') showNotif(R.notif_msg); reminder(); });
    };
  }

  function routeMain() {
    var r = (location.hash || '#start').slice(1).split('/');
    switch (r[0]) {
      case 'sok': case 'receta': return juice();
      case 'plan': return plan();
      case 'dzien': case 'dia': return day(+r[1]);
      case 'postepy': return progress();
      case 'wiecej': case 'mas': return more();
      case 'przepisy': return recipes();
      case 'przepis': return recipe(+r[1]);
      case 'wersje': case 'variantes': return variants();
      case 'zasady': case 'reglas': return rules();
      case 'zakupy': case 'compras': return shopping();
      case 'kenji': return kenji();
      case 'przypomnienie': return reminder();
      case 'faq': return faq();
      default: return home();
    }
  }

  /* =====================================================================
     EXTRAS (upsells) — cada uno en su carpeta, sin barra inferior
     ===================================================================== */
  function xHero(X, imgName, lead) {
    return hero({ img: imgName, back: BASE, backLabel: T.ui.back_app, kicker: X.kicker || X.brand, title: X.title, lead: lead || X.intro, vk: T.vk });
  }
  function segtabs(items, active) {
    return '<nav class="segtabs">' + items.map(function (i) { return '<a href="#' + i[0] + '" class="' + (active === i[0] ? 'on' : '') + '">' + esc(i[1]) + '</a>'; }).join('') + '</nav>';
  }
  function xfoot() { return '<a class="btn ghost" href="' + BASE + '">' + esc(T.ui.back_app) + '</a>' + foot(); }

  /* ---- menu ---- */
  function menu() {
    var M = T.extras.menu, r = (location.hash || '#menu/1').slice(1).split('/'), tab = r[0] || 'menu', w = Math.min(3, Math.max(1, +r[1] || +get('mweek', 1)));
    set('mweek', w);
    var weekChips = '<div class="chips" style="margin-bottom:12px">' + M.weeks.map(function (wk, i) { return '<a class="chip' + (i + 1 === w ? ' on' : '') + '" href="#' + tab + '/' + (i + 1) + '">' + esc(M.week) + ' ' + (i + 1) + '</a>'; }).join('') + '</div>';
    var body = '';
    if (tab === 'zakupy') {
      body = weekChips + '<p class="small muted" style="margin:0 4px 12px">' + esc(M.shop_note) + '</p>' + M.weeks[w - 1].shop.map(function (g, gi) {
        return '<section class="card"><span class="label">' + esc(g.t) + '</span>' + chkList(g.items, 'mshop', w + '_' + gi + '_') + '</section>';
      }).join('');
    } else if (tab === 'zasady') {
      body = '<section class="card">' + M.rules.map(function (x, i) { return '<div class="rule"><div class="kj">' + (i + 1) + '</div><div><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span></div></div>'; }).join('') + '</section>';
    } else {
      var eaten = get('meaten', []), wk = M.weeks[w - 1];
      body = weekChips + '<h3 class="wk" style="margin-top:4px">' + esc(wk.title) + '</h3>' + wk.days.map(function (d, i) {
        var n = (w - 1) * 7 + i + 1, on = eaten.indexOf(n) >= 0;
        return '<section class="card"><div class="dayhead"><h3>' + esc(M.weekdays[i]) + ' <small class="muted" style="font-family:var(--sans);font-size:12px">· ' + esc(M.day) + ' ' + n + '</small></h3><button class="pill' + (on ? ' on' : '') + '" data-n="' + n + '">' + (on ? '✓ ' : '') + esc(M.eaten) + '</button></div>' +
          ['s', 'o', 'k'].map(function (m) { return '<div class="meal"><span class="m">' + esc(M.meals[m]) + '</span><p>' + esc(d[m]) + '</p></div>'; }).join('') +
          '<p class="note">' + ic('cup', ' width="15" height="15"') + esc(M.juice_note) + '</p></section>';
      }).join('');
    }
    var html = xHero(M, w === 2 ? 'lunch' : w === 3 ? 'dinner' : 'breakfast') + '<main class="lift">' +
      segtabs([['menu/' + w, M.tab_menu], ['zakupy/' + w, M.tab_shop], ['zasady', M.tab_rules]], tab === 'zasady' ? 'zasady' : (tab === 'zakupy' ? 'zakupy/' + w : 'menu/' + w)) + body + xfoot() + '</main>';
    render(html);
    bindChecks('.chk li', 'mshop');
    $$('.pill[data-n]').forEach(function (b) { b.onclick = function () { var on = toggle('meaten', +b.getAttribute('data-n')); b.classList.toggle('on', on); b.textContent = (on ? '✓ ' : '') + M.eaten; }; });
  }

  /* ---- sen ---- */
  function sen() {
    var S = T.extras.sen, tab = (location.hash || '#rutyna').slice(1) || 'rutyna', body = '';
    if (tab === 'noce') {
      var done = get('sdone', []).map(Number);
      body = '<section class="card dark"><div class="ringbig"><div class="ring">' + ringSvg(done.length / 14, '#fff', 'rgba(255,255,255,.18)') + '<b>' + done.length + '<small>/14</small></b></div><div><span class="label">' + esc(S.nights_title) + '</span><p class="small">' + esc(S.nights_note) + '</p></div></div></section>' +
        '<section class="card"><ul class="chk">' + S.nights.map(function (n, i) {
          return '<li data-k="' + (i + 1) + '" class="' + (done.indexOf(i + 1) >= 0 ? 'x' : '') + '"><span class="bx"></span><span><b style="color:var(--plum)">' + esc(S.night) + ' ' + (i + 1) + ' · ' + esc(n.t) + '</b><br><span class="small muted">' + esc(n.d) + '</span></span></li>';
        }).join('') + '</ul></section>';
    } else if (tab === 'napoje') {
      body = S.drinks.map(function (d) {
        return '<section class="card"><h2>' + esc(d.t) + '</h2><ul class="ing">' + d.ing.map(function (x) { return '<li>' + esc(x) + '</li>'; }).join('') + '</ul><p class="small" style="margin-top:8px">' + esc(d.d) + '</p></section>';
      }).join('');
    } else {
      body = '<section class="card"><span class="label">' + esc(S.routine_title) + '</span><ol class="steps">' + S.routine.map(function (x) { return '<li><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span></li>'; }).join('') + '</ol></section>' +
        '<section class="card breath"><span class="label">' + esc(S.breath_title) + '</span><div class="orb" id="orb"><span id="olbl">4-7-8</span></div><button class="btn" id="bb">' + esc(S.breath_btn) + '</button></section>' +
        '<section class="card"><span class="label">' + esc(S.food_title) + '</span>' + S.food.map(function (x) { return '<div class="rule"><div class="kj">' + ic('moon', ' width="20" height="20"') + '</div><div><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span></div></div>'; }).join('') + '</section>' +
        '<section class="card soft"><span class="label">' + esc(S.bedroom_title) + '</span>' + S.bedroom.map(function (x) { return '<p style="margin:6px 0"><b>' + esc(x.t) + '.</b> ' + esc(x.d) + '</p>'; }).join('') + '</section>';
    }
    var html = xHero(S, 'sleep') + '<main class="lift">' + segtabs([['rutyna', S.tab_routine], ['noce', S.tab_nights], ['napoje', S.tab_drinks]], tab) + body + xfoot() + '</main>';
    render(html);
    $$('.chk li').forEach(function (li) { li.addEventListener('click', function () { var a = get('sdone', []).map(Number), n = +li.getAttribute('data-k'), i = a.indexOf(n); if (i >= 0) a.splice(i, 1); else a.push(n); set('sdone', a); li.classList.toggle('x'); setTimeout(sen, 300); }); });
    var bb = document.getElementById('bb');
    if (bb) bb.onclick = function () {
      var orb = $('#orb'), lbl = $('#olbl'), cyc = 0; bb.disabled = true; bb.style.opacity = .5;
      function step() {
        if (!document.getElementById('orb')) return;
        if (cyc >= 4) { lbl.textContent = S.breath_end; orb.style.transitionDuration = '2s'; orb.style.transform = 'scale(.75)'; bb.disabled = false; bb.style.opacity = 1; return; }
        lbl.textContent = S.breath_in; orb.style.transitionDuration = '4s'; orb.style.transform = 'scale(1)';
        setTimeout(function () { lbl.textContent = S.breath_hold; }, 4000);
        setTimeout(function () { lbl.textContent = S.breath_out; orb.style.transitionDuration = '8s'; orb.style.transform = 'scale(.6)'; }, 11000);
        setTimeout(function () { cyc++; step(); }, 19000);
      }
      step();
    };
  }

  /* ---- slodycze ---- */
  function slodycze() {
    var S = T.extras.slodycze, r = (location.hash || '').slice(1).split('/');
    if (r[0] === 'p' && S.items[+r[1]]) {
      var i = +r[1];
      render(recipeDetail(S.items[i], { back: '#lista', backLabel: S.list_title, favKey: 'dfav', idx: i, extraBtn: '<div class="pager">' + (i > 0 ? '<a href="#p/' + (i - 1) + '">← ' + esc(S.items[i - 1].t) + '</a>' : '<span></span>') + (i < S.items.length - 1 ? '<a href="#p/' + (i + 1) + '">' + esc(S.items[i + 1].t) + ' →</a>' : '<span></span>') + '</div>' }));
      return bindRecipe('dfav', i);
    }
    var f = r[0] === 'f' ? r[1] : 'all', favs = get('dfav', []);
    var list = S.items.map(function (x, i) { return [x, i]; }).filter(function (p) { return f === 'quick' ? p[0].time <= 5 : f === 'fav' ? favs.indexOf(p[1]) >= 0 : true; });
    var html = xHero(S, 'dessert1') + '<main class="lift">' +
      (f === 'all' ? '<section class="card"><span class="label">' + esc(S.rules_title) + '</span>' + S.rules.map(function (x, i) { return '<div class="rule"><div class="kj">' + (i + 1) + '</div><div><b>' + esc(x.t) + '</b><span>' + esc(x.d) + '</span></div></div>'; }).join('') + '</section>' +
        '<section class="card dark"><span class="label">' + esc(S.choc_title) + '</span><div class="streak" style="margin-top:6px">' + S.choc.map(function (x) { return '<div><small>' + esc(x.t) + '</small><p style="font-weight:600;font-size:14px;margin-top:2px">' + esc(x.d) + '</p></div>'; }).join('') + '</div></section>' : '') +
      sec(S.list_title, S.items.length + '') +
      '<div class="chips" style="margin-bottom:12px">' + S.filters.map(function (x) { return '<a class="chip' + (x.id === f ? ' on' : '') + '" href="#' + (x.id === 'all' ? 'lista' : 'f/' + x.id) + '">' + esc(x.t) + '</a>'; }).join('') + '</div>' +
      (list.length ? '<div class="tiles">' + list.map(function (p) {
        return '<a class="tile img" href="#p/' + p[1] + '"><img src="' + img(p[0].img) + '" alt="" loading="lazy"><div class="tx"><span class="meta">' + ic('clock', ' width="13" height="13"') + p[0].time + ' ' + esc(T.ui.min) + (favs.indexOf(p[1]) >= 0 ? ' · ♥' : '') + '</span><b>' + (p[1] + 1) + '. ' + esc(p[0].t) + '</b></div></a>';
      }).join('') + '</div>' : '<section class="card soft"><p>' + esc(T.ui.no_favs) + '</p></section>') +
      xfoot() + '</main>';
    render(html);
  }

  /* ---- soki ---- */
  function doy() { var n = new Date(), s = new Date(n.getFullYear(), 0, 0); return Math.floor((n - s) / 864e5); }
  function soki() {
    var S = T.extras.soki, r = (location.hash || '').slice(1).split('/'), tried = get('jtried', []).map(Number);
    if (r[0] === 'p' && S.items[+r[1]]) {
      var i = +r[1], x = S.items[i], on = tried.indexOf(i) >= 0;
      var extra = '<section class="card soft"><span class="label">' + esc(S.how_title) + '</span><p class="small">' + esc(S.how) + '</p></section>' +
        '<button class="btn' + (on ? ' ok' : '') + '" id="tr">' + esc(on ? '✓ ' + S.tried : S.mark_tried) + '</button>' +
        '<div class="pager">' + (i > 0 ? '<a href="#p/' + (i - 1) + '">← ' + (i) + '</a>' : '<span></span>') + (i < S.items.length - 1 ? '<a href="#p/' + (i + 1) + '">' + (i + 2) + ' →</a>' : '<span></span>') + '</div>';
      render(recipeDetail({ t: (i + 1) + '. ' + x.t, img: x.img, ing: x.ing, d: x.d }, { back: '#lista', backLabel: S.title, favKey: 'jfav', idx: i, kicker: S.kicker, extraBtn: extra }));
      bindRecipe('jfav', i);
      $('#tr').onclick = function () { var n = toggle('jtried', i); if (n) confetti(); soki(); };
      return;
    }
    var ti = doy() % S.items.length, tj = S.items[ti];
    var html = xHero(S, 'berries') + '<main class="lift">' +
      '<a class="card dark" href="#p/' + ti + '" style="display:block;text-decoration:none"><span class="label">' + esc(S.today) + '</span><h2>' + (ti + 1) + '. ' + esc(tj.t) + '</h2><p class="small">' + esc(tj.d) + '</p>' +
      '<div class="prog"><i style="width:' + Math.round(tried.length / S.items.length * 100) + '%"></i></div><small style="opacity:.85">' + tried.length + '/' + S.items.length + ' ' + esc(S.tried_count) + '</small></a>' +
      '<section class="card soft"><span class="label">' + esc(S.how_title) + '</span><p class="small">' + esc(S.how) + '</p></section>' +
      S.groups.map(function (g) {
        var out = sec(g.t, g.from + '–' + g.to) + '<section class="card" style="padding:6px 16px">';
        for (var k = g.from - 1; k < g.to; k++) {
          var it = S.items[k];
          out += '<a href="#p/' + k + '" style="display:flex;gap:12px;align-items:center;padding:10px 0;border-bottom:1px solid var(--line);text-decoration:none"><img src="' + img(it.img) + '" alt="" loading="lazy" style="width:52px;height:52px;border-radius:14px;object-fit:cover;flex:none"><span style="flex:1"><b style="color:var(--plum);font-size:14.5px">' + (k + 1) + '. ' + esc(it.t) + '</b><br><span class="small muted">' + esc(it.d) + '</span></span>' + (tried.indexOf(k) >= 0 ? '<span style="color:#2f6a4b">' + ic('check', ' width="20" height="20"') + '</span>' : '') + '</a>';
        }
        return out + '</section>';
      }).join('') +
      '<section class="card"><span class="label">' + esc(S.swaps_title) + '</span>' + S.swaps.map(function (x) { return '<p style="margin:6px 0"><b>' + esc(x.t) + '</b> ' + esc(x.d) + '</p>'; }).join('') + '</section>' +
      xfoot() + '</main>';
    render(html);
  }

  /* ---- prostata ---- */
  function prostata() {
    var P = T.prostata, done = get('pdone', []).map(Number), days = '';
    for (var d = 1; d <= 14; d++) days += '<button class="day' + (done.indexOf(d) >= 0 ? ' ok' : '') + '" data-d="' + d + '"><b>' + d + '</b></button>';
    var html = hero({ img: 'prostata', back: BASE, backLabel: T.ui.back_app, kicker: P.brand, title: P.title, lead: P.intro, vk: T.vk }) +
      '<main class="lift">' +
      '<section class="card"><span class="label">' + esc(P.recipe_title) + '</span><ul class="ing">' + P.recipe.map(function (i) { return '<li>' + esc(i) + '</li>'; }).join('') + '</ul></section>' +
      '<section class="card"><span class="label">' + esc(T.ui.steps) + '</span><ol class="steps">' + P.steps.map(function (i) { return '<li><span>' + esc(i) + '</span></li>'; }).join('') + '</ol></section>' +
      '<section class="card dark"><span class="label">' + esc(P.when_title) + '</span><p>' + esc(P.when) + '</p></section>' +
      '<section class="card"><span class="label">' + esc(P.days_title) + '</span><p class="small muted" style="margin-bottom:10px">' + esc(P.days_note) + '</p><div class="days" id="pd">' + days + '</div><div class="prog"><i id="pp" style="width:' + Math.round(done.length / 14 * 100) + '%"></i></div><small class="muted" id="pc">' + done.length + '/14 ' + esc(P.days_done) + '</small></section>' +
      '<section class="card"><span class="label">' + esc(P.habits_title) + '</span><ol class="steps">' + P.habits.map(function (i) { return '<li><span>' + esc(i) + '</span></li>'; }).join('') + '</ol></section>' +
      '<section class="card soft"><span class="label">' + esc(P.foods_title) + '</span>' + P.foods.map(function (x) { return '<p style="margin:6px 0"><b>' + esc(x.t) + '.</b> ' + esc(x.d) + '</p>'; }).join('') + '</section>' +
      '<p class="warn">' + esc(P.warn) + '</p>' + xfoot() + '</main>';
    render(html);
    $$('#pd .day').forEach(function (b) {
      b.onclick = function () {
        var n = +b.getAttribute('data-d'), c = get('pdone', []).map(Number), i = c.indexOf(n);
        if (i >= 0) c.splice(i, 1); else c.push(n); set('pdone', c); b.classList.toggle('ok');
        $('#pp').style.width = Math.round(c.length / 14 * 100) + '%'; $('#pc').textContent = c.length + '/14 ' + P.days_done;
      };
    });
  }

  function route() {
    if (MODE === 'prostata') return prostata();
    if (MODE === 'menu') return menu();
    if (MODE === 'sen') return sen();
    if (MODE === 'slodycze') return slodycze();
    if (MODE === 'soki') return soki();
    return routeMain();
  }

  fetch(BASE + 'i18n/' + LANG + '.json').then(function (r) { return r.json(); }).then(function (j) {
    T = j; document.documentElement.lang = j.lang;
    var X = MODE === 'prostata' ? j.prostata : (j.extras && j.extras[MODE]);
    document.title = X ? X.brand + ' · ' + j.brand_short : j.brand;
    if (MODE === 'main') migrate();
    window.addEventListener('hashchange', route); route();
  }).catch(function () { el.innerHTML = '<p style="padding:40px;text-align:center">…</p>'; });

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', function () { navigator.serviceWorker.register(BASE + 'sw.js').catch(function () {}); });
  }
})();
