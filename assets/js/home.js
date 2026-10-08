// Home page: FlashCAT figure viewer, fire weather model diagram, latest writing.
(function () {
  var $ = function (id) { return document.getElementById(id); };
  var C = { ink: '#22242b', dim: '#7a818c', line: '#e4ddd2', bg: '#fffdf9', soft: '#f2ece1', acc: '#b1471a', teal: '#1f6f6b', ochre: '#b8862b', slate: '#3d5a80' };

  // FlashCAT figure viewer. Figures live in figures/<index>_<view>.jpg.
  var IDX = [
    ['eddi', 'EDDI-14', 'Evaporative Demand Drought Index'],
    ['esi', 'ESI-14', 'Evaporative Stress Index'],
    ['sesr', 'SESR', 'Standardized Evaporative Stress Ratio'],
    ['smvi', 'SMVI', 'Soil Moisture Volatility Index'],
    ['smpd', 'SMPD', 'Soil Moisture Percentile Decline'],
    ['fd_rzsm', 'FD-RZSM', 'Root-zone soil moisture flash drought'],
    ['all', 'All six', 'Every index side by side']];
  var VIEW = [
    ['climatology', 'Climatology', 'Mean flash droughts per year and mean event duration, 1980 to 2022.'],
    ['trends', 'Trends', 'Theil-Sen decadal trend in event frequency and duration, with Mann-Kendall significance.'],
    ['growing_season', 'Growing season', 'Events restricted to April to October in the north and October to April in the south.'],
    ['timeseries_zonal', 'Zonal record', 'Global and zonal annual event counts through the record.'],
    ['regions', 'Regions', 'Annual counts and fitted trends for ten regions.']];
  var cur = { i: 0, v: 0 };
  function tabs(el, list, key) {
    el.innerHTML = list.map(function (t, j) {
      return '<button class="tab" role="tab" data-j="' + j + '" title="' + t[2] + '">' + t[1] + '</button>';
    }).join('');
    [].forEach.call(el.querySelectorAll('.tab'), function (b) {
      b.onclick = function () { cur[key] = +b.getAttribute('data-j'); show(); };
    });
  }
  function show() {
    var all = IDX[cur.i][0] === 'all', src, cap;
    if (all) { src = 'figures/regions_index_comparison.jpg'; cap = '<b>Ten regions, six indices.</b> Annual event counts and fitted trends for each index side by side.'; }
    else {
      src = 'figures/' + IDX[cur.i][0] + '_' + VIEW[cur.v][0] + '.jpg';
      cap = '<b>' + IDX[cur.i][1] + ', ' + VIEW[cur.v][1].toLowerCase() + '.</b> ' + IDX[cur.i][2] + '. ' + VIEW[cur.v][2];
    }
    [].forEach.call($('fc-idx').querySelectorAll('.tab'), function (b, j) { b.classList.toggle('on', j === cur.i); b.setAttribute('aria-selected', j === cur.i); });
    [].forEach.call($('fc-view').querySelectorAll('.tab'), function (b, j) { b.classList.toggle('on', !all && j === cur.v); b.disabled = all; b.style.opacity = all ? .4 : 1; });
    var img = $('fc-img');
    if (img.getAttribute('src') !== src) {
      img.classList.add('loading');
      var pre = new Image();
      pre.onload = function () { img.src = src; img.classList.remove('loading'); };
      pre.src = src;
    }
    img.alt = cap.replace(/<[^>]+>/g, '');
    $('fc-link').href = src; $('fc-cap').innerHTML = cap;
  }
  if ($('fc-idx')) { tabs($('fc-idx'), IDX, 'i'); tabs($('fc-view'), VIEW, 'v'); show(); }

  // Fire weather attribution model diagram.
  var svg = $('fwi');
  if (svg) {
    var NS = 'http://www.w3.org/2000/svg';
    var el = function (tag, a, txt) { var e = document.createElementNS(NS, tag); for (var k in a) e.setAttribute(k, a[k]); if (txt) e.textContent = txt; svg.appendChild(e); return e; };
    var F = 'ui-sans-serif,-apple-system,Segoe UI,Helvetica,Arial,sans-serif';
    var box = function (x, y, w, h, col, t1, t2) {
      el('rect', { x: x, y: y, width: w, height: h, rx: 8, fill: C.bg, stroke: col, 'stroke-width': 1.3 });
      el('rect', { x: x, y: y + 8, width: 3.5, height: h - 16, rx: 1.5, fill: col });
      el('text', { x: x + 13, y: y + 19, 'font-family': F, 'font-size': 12.5, 'font-weight': 700, fill: C.ink }, t1);
      if (t2) el('text', { x: x + 13, y: y + 35, 'font-family': F, 'font-size': 10.5, fill: C.dim }, t2);
    };
    // Branch B: 12 LSTM cells with attention weights above.
    var att = [.02, .03, .03, .05, .04, .06, .08, .07, .1, .14, .18, .2];
    el('text', { x: 10, y: 18, 'font-family': F, 'font-size': 10.5, fill: C.dim }, 'additive attention over weeks t−12 … t−1 (illustrative)');
    att.forEach(function (a, j) {
      var x = 10 + j * 22, h = a * 300;
      var bar = el('rect', { x: x + 2, y: 92 - h, width: 14, height: h, rx: 2, fill: C.acc, opacity: .85 });
      bar.appendChild(Object.assign(document.createElementNS(NS, 'title'), { textContent: 'week t−' + (12 - j) + ': weight ' + a.toFixed(2) }));
      el('rect', { x: x, y: 100, width: 18, height: 22, rx: 3, fill: C.teal, opacity: .3 + j * .055 });
      if (j < 11) el('path', { d: 'M' + (x + 18) + ' 111 L' + (x + 22) + ' 111', stroke: C.teal, 'stroke-width': 1.2 });
    });
    el('text', { x: 10, y: 138, 'font-family': F, 'font-size': 10.5, fill: C.dim }, 'LSTM over soil moisture, NDVI, VOD');
    box(10, 160, 250, 46, C.slate, 'Concurrent week t', 'Tmax, Tmin, RH, precip, VPD, wind');
    box(10, 222, 250, 46, C.ochre, 'Static landscape', 'vegetation, elevation, climate normals');
    // merge
    var mx = 330, my = 150;
    [['M274 111 C310 111 300 ' + (my + 14) + ' ' + mx + ' ' + (my + 14), C.teal], ['M260 183 C300 183 300 ' + (my + 24) + ' ' + mx + ' ' + (my + 24), C.slate], ['M260 245 C305 245 305 ' + (my + 34) + ' ' + mx + ' ' + (my + 34), C.ochre]].forEach(function (p) {
      el('path', { d: p[0], fill: 'none', stroke: p[1], 'stroke-width': 1.6, opacity: .8 });
    });
    el('rect', { x: mx, y: my, width: 74, height: 48, rx: 8, fill: C.ink });
    el('text', { x: mx + 37, y: my + 21, 'text-anchor': 'middle', 'font-family': F, 'font-size': 12, 'font-weight': 700, fill: '#fff' }, 'concat');
    el('text', { x: mx + 37, y: my + 36, 'text-anchor': 'middle', 'font-family': F, 'font-size': 11, fill: '#d8d3ca' }, '+ MLP');
    el('path', { d: 'M' + (mx + 74) + ' ' + (my + 24) + ' L' + (mx + 104) + ' ' + (my + 24), stroke: C.ink, 'stroke-width': 1.6 });
    el('text', { x: mx + 110, y: my + 22, 'font-family': F, 'font-size': 15, 'font-weight': 700, fill: C.acc }, 'FWI');
    el('text', { x: mx + 110, y: my + 38, 'font-family': F, 'font-size': 10.5, fill: C.dim }, 'week t');
  }

  // Latest writing.
  var hp = $('home-posts');
  if (hp && window.renderPostRows) renderPostRows(hp, 'writing/');
})();
