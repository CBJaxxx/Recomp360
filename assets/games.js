// Games page: search, filters, sorting and pages (15 games each). Works on the cards that are in
// games.html, in the order they are written (newest added first). To add a game, add its card there.
// The choices are kept in the address (?q=halo&sort=az&page=2), so a view can be linked.
(function () {
  var PER_PAGE = 15;
  var grid = document.getElementById('game-grid'), bar = document.getElementById('game-tools');
  if (!grid || !bar) return;
  var $ = function (id) { return document.getElementById(id); };
  var q = $('g-search'), sort = $('g-sort'), stage = $('g-stage'), type = $('g-type');
  var chips = [].slice.call(bar.querySelectorAll('.chip')), pager = $('g-pager');
  var plain = function (s) {
    return (s || '').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['\u2019]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  };
  var games = [].slice.call(grid.querySelectorAll('.game')).map(function (el, i) {
    var title = el.querySelector('h3').textContent;
    var tags = [].slice.call(el.querySelectorAll('.tag')).map(function (t) { return t.textContent; });
    var cover = el.querySelector('img').getAttribute('src').replace(/^.*\/|\.jpg$/g, '');
    return {
      el: el, i: i, tags: tags, year: +el.dataset.year || 0, type: el.dataset.type || '',
      stage: el.querySelector('.stage').textContent.trim().toLowerCase(), name: plain(title).replace(/^(the|a) /, ''),
      text: ' ' + plain([title, el.dataset.alt, el.querySelector('p').textContent, tags.join(' '), el.dataset.year, cover].join(' '))
    };
  });
  var byName = function (a, b) { return a.name.localeCompare(b.name, 'en', { numeric: true }); };
  var orders = {
    added: function (a, b) { return a.i - b.i; },
    az: byName,
    za: function (a, b) { return byName(b, a); },
    newest: function (a, b) { return b.year - a.year || byName(a, b); },
    oldest: function (a, b) { return a.year - b.year || byName(a, b); }
  };
  var page = 1;
  var has = function (sel, v) { return [].some.call(sel.options, function (o) { return o.value === v; }); };
  var isOn = function (c) { return c.getAttribute('aria-pressed') === 'true'; };

  function read() {
    var p = new URLSearchParams(location.search), f = (p.get('has') || '').split(',');
    q.value = p.get('q') || '';
    sort.value = has(sort, p.get('sort')) ? p.get('sort') : 'added';
    stage.value = has(stage, p.get('stage')) ? p.get('stage') : '';
    type.value = has(type, p.get('type')) ? p.get('type') : '';
    chips.forEach(function (c) { c.setAttribute('aria-pressed', f.indexOf(c.dataset.tag) >= 0); });
    page = parseInt(p.get('page'), 10) || 1;
  }
  function write(push) {
    var p = new URLSearchParams(), f = chips.filter(isOn).map(function (c) { return c.dataset.tag; });
    if (q.value.trim()) p.set('q', q.value.trim());
    if (sort.value !== 'added') p.set('sort', sort.value);
    if (stage.value) p.set('stage', stage.value);
    if (type.value) p.set('type', type.value);
    if (f.length) p.set('has', f.join(','));
    if (page > 1) p.set('page', page);
    var s = p.toString(), url = location.pathname + (s ? '?' + s : '');
    try { history[push ? 'pushState' : 'replaceState'](null, '', url); } catch (e) { /* opened as a file */ }
  }
  function button(label, inner, to, extra) {
    var b = document.createElement('button');
    b.type = 'button'; b.className = 'pg' + (extra || ''); b.innerHTML = inner; b.setAttribute('aria-label', label);
    if (to === page) b.setAttribute('aria-current', 'page');
    b.addEventListener('click', function () {
      page = to; draw(); write(true);
      bar.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
      var now = pager.querySelector('[aria-current]'); if (now) now.focus({ preventScroll: true });
    });
    return b;
  }
  var arrow = function (d) {
    return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="' + d + '"/></svg>';
  };
  // All page numbers up to 7 pages; beyond that the first, the last and those around the current one.
  function numbers(n) {
    var out = [], last = 0;
    for (var i = 1; i <= n; i++) {
      if (n > 7 && i !== 1 && i !== n && Math.abs(i - page) > 1) continue;
      if (last && i - last > 1) out.push(0);
      out.push(i); last = i;
    }
    return out;
  }
  function draw() {
    var words = plain(q.value).split(' ').filter(Boolean), want = chips.filter(isOn).map(function (c) { return c.dataset.tag; });
    var hit = games.filter(function (g) {
      return (!stage.value || g.stage === stage.value) && (!type.value || g.type === type.value) &&
        want.every(function (t) { return g.tags.indexOf(t) >= 0; }) &&
        words.every(function (w) { return g.text.indexOf(' ' + w) >= 0; });
    }).sort(orders[sort.value]);
    var pages = Math.max(1, Math.ceil(hit.length / PER_PAGE));
    page = Math.min(Math.max(1, page), pages);
    var from = (page - 1) * PER_PAGE, shown = hit.slice(from, from + PER_PAGE);
    games.forEach(function (g) { g.el.hidden = true; });
    shown.forEach(function (g) { g.el.hidden = false; grid.appendChild(g.el); });
    $('g-count').textContent = !hit.length ? 'No games found' : hit.length === 1 ? '1 game' :
      pages > 1 ? 'Showing ' + (from + 1) + '\u2013' + (from + shown.length) + ' of ' + hit.length + ' games' : hit.length + ' games';
    $('g-none').hidden = hit.length > 0;
    $('g-reset').hidden = !(words.length || want.length || stage.value || type.value);
    pager.hidden = pages < 2;
    pager.textContent = '';
    if (pages < 2) return;
    var prev = button('Previous page', arrow('M15 5l-7 7 7 7'), page - 1), next = button('Next page', arrow('M9 5l7 7-7 7'), page + 1);
    prev.disabled = page === 1; next.disabled = page === pages;
    pager.appendChild(prev);
    numbers(pages).forEach(function (n) {
      if (n) { pager.appendChild(button('Page ' + n, String(n), n)); return; }
      var gap = document.createElement('span'); gap.className = 'gap'; gap.textContent = '\u2026'; pager.appendChild(gap);
    });
    pager.appendChild(next);
  }
  function changed() { page = 1; draw(); write(false); }
  function reset() {
    q.value = ''; stage.value = ''; type.value = '';
    chips.forEach(function (c) { c.setAttribute('aria-pressed', 'false'); });
    changed(); q.focus();
  }
  q.addEventListener('input', changed);
  [sort, stage, type].forEach(function (s) { s.addEventListener('change', changed); });
  chips.forEach(function (c) { c.addEventListener('click', function () { c.setAttribute('aria-pressed', !isOn(c)); changed(); }); });
  $('g-reset').addEventListener('click', reset);
  $('g-none-reset').addEventListener('click', reset);
  window.addEventListener('popstate', function () { read(); draw(); });
  bar.hidden = false;
  read(); draw();
})();
