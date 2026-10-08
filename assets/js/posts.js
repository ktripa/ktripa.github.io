// Post registry and generated thumbnails. Shared by the home page and writing/index.html.
// To add a post: write writing/<slug>.html from writing/_template.html, then add an entry here.
(function () {
  var C = { ink: '#22242b', dim: '#7a818c', line: '#e4ddd2', bg: '#fffdf9', acc: '#b1471a', teal: '#1f6f6b', ochre: '#b8862b', slate: '#3d5a80' };

  var POSTS = [
    { slug: 'lstm-reservoir', title: 'What an LSTM remembers about rain',
      blurb: 'Strip an LSTM cell down and you find a linear reservoir, the oldest model in hydrology. Give its gates a thermometer and it learns to build a snowpack.',
      date: 'October 2026', tags: ['Deep learning', 'Hydrology'], art: 'lstm' },
    { slug: 'scaling-laws', title: 'Where the compute should go',
      blurb: 'A fixed FLOP budget, two knobs: model size and data. Drag the budget and watch the optimum slide along a valley, and see why scientific foundation models hit a data wall first.',
      date: 'October 2026', tags: ['Foundation models'], art: 'scaling' },
    { slug: 'roofline', title: 'Why your GPU is mostly waiting',
      blurb: 'The roofline model in one picture. Most scientific kernels never touch the compute peak, and the fix is usually arithmetic intensity, not a bigger GPU.',
      date: 'October 2026', tags: ['HPC', 'GPUs'], art: 'roofline' },
    { slug: 'bloch-sphere', title: 'A qubit you can turn by hand',
      blurb: 'Every single-qubit gate is a rotation of a sphere. Apply H, S, T and X yourself, watch the state move, and see interference undo a superposition.',
      date: 'October 2026', tags: ['Quantum computing'], art: 'bloch' }
  ];

  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  var ART = {
    lstm: function () {
      var r = rng(7), s = '', S = 0, pts = [];
      for (var i = 0; i < 40; i++) {
        var p = r() < 0.28 ? 6 + r() * 34 : 0;
        if (p) s += '<rect x="' + (14 + i * 7.3) + '" y="18" width="5" height="' + p.toFixed(1) + '" rx="1" fill="' + C.slate + '" opacity=".75"/>';
        S = 0.86 * S + p; pts.push((14 + i * 7.3 + 2.5).toFixed(1) + ',' + (186 - S * 0.62).toFixed(1));
      }
      return s + '<line x1="10" y1="188" x2="310" y2="188" stroke="' + C.line + '"/>' +
        '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + C.acc + '" stroke-width="2.6" stroke-linejoin="round"/>' +
        '<text x="300" y="118" text-anchor="end" font-family="sans-serif" font-size="11" fill="' + C.dim + '">c<tspan dy="3" font-size="8">t</tspan><tspan dy="-3"> = f c</tspan><tspan dy="3" font-size="8">t-1</tspan><tspan dy="-3"> + i x</tspan><tspan dy="3" font-size="8">t</tspan></text>';
    },
    scaling: function () {
      var s = '<line x1="24" y1="186" x2="304" y2="186" stroke="' + C.line + '"/><line x1="24" y1="20" x2="24" y2="186" stroke="' + C.line + '"/>', mins = [];
      for (var k = 0; k < 5; k++) {
        var cx = 70 + k * 46, cy = 82 + k * 20, d = '';
        for (var x = -60; x <= 60; x += 4) { d += (x === -60 ? 'M' : 'L') + (cx + x).toFixed(1) + ',' + (cy - 0.012 * x * x).toFixed(1); }
        s += '<path d="' + d + '" fill="none" stroke="' + [C.slate, C.teal, C.ochre, C.acc, C.ink][k] + '" stroke-width="2" opacity=".85"/>';
        mins.push(cx + ',' + cy);
      }
      s += '<polyline points="' + mins.join(' ') + '" fill="none" stroke="' + C.ink + '" stroke-dasharray="4 4"/>';
      mins.forEach(function (m) { var p = m.split(','); s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4" fill="' + C.bg + '" stroke="' + C.ink + '" stroke-width="2"/>'; });
      return s;
    },
    roofline: function () {
      var s = '';
      for (var g = 0; g < 6; g++) s += '<line x1="' + (30 + g * 52) + '" y1="20" x2="' + (30 + g * 52) + '" y2="186" stroke="' + C.line + '" stroke-width=".7"/>';
      s += '<path d="M30 180 L180 48 L304 48" fill="none" stroke="' + C.ink + '" stroke-width="2.6"/>' +
        '<path d="M30 180 L180 48 L304 48 L304 186 L30 186Z" fill="' + C.acc + '" opacity=".06"/>';
      [[52, 160, C.slate], [96, 122, C.teal], [140, 84, C.ochre], [250, 58, C.acc]].forEach(function (p) {
        s += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="6" fill="' + p[2] + '"/>';
      });
      return s + '<text x="300" y="40" text-anchor="end" font-family="sans-serif" font-size="11" fill="' + C.dim + '">peak FLOP/s</text>' +
        '<text x="62" y="96" font-family="sans-serif" font-size="11" fill="' + C.dim + '" transform="rotate(-41 62 96)">bandwidth</text>';
    },
    bloch: function () {
      var cx = 160, cy = 106, R = 70;
      return '<circle cx="' + cx + '" cy="' + cy + '" r="' + R + '" fill="' + C.teal + '" fill-opacity=".05" stroke="' + C.ink + '" stroke-width="1.4"/>' +
        '<ellipse cx="' + cx + '" cy="' + cy + '" rx="' + R + '" ry="22" fill="none" stroke="' + C.dim + '" stroke-dasharray="3 4"/>' +
        '<line x1="' + cx + '" y1="' + (cy - R - 8) + '" x2="' + cx + '" y2="' + (cy + R + 8) + '" stroke="' + C.dim + '" stroke-width=".8"/>' +
        '<path d="M' + cx + ' ' + cy + ' L' + (cx + 50) + ' ' + (cy - 46) + '" stroke="' + C.acc + '" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="' + (cx + 50) + '" cy="' + (cy - 46) + '" r="6" fill="' + C.acc + '"/>' +
        '<path d="M' + (cx + 50) + ' ' + (cy - 46) + ' Q ' + (cx + 86) + ' ' + (cy + 4) + ' ' + (cx + 40) + ' ' + (cy + 18) + '" fill="none" stroke="' + C.acc + '" stroke-dasharray="3 4" opacity=".6"/>' +
        '<text x="' + (cx + 8) + '" y="' + (cy - R - 2) + '" font-family="serif" font-size="14" fill="' + C.ink + '">|0⟩</text>' +
        '<text x="' + (cx + 8) + '" y="' + (cy + R + 14) + '" font-family="serif" font-size="14" fill="' + C.ink + '">|1⟩</text>';
    }
  };

  function svg(art) {
    return '<svg viewBox="0 0 320 204" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><rect width="320" height="204" fill="' + C.bg + '"/>' + ART[art]() + '</svg>';
  }
  function chips(tags) {
    var cls = ['', ' teal', ' slate', ' ochre'];
    return tags.map(function (t, i) { return '<span class="chip' + cls[i % 4] + '">' + t + '</span>'; }).join('');
  }

  window.SITE_POSTS = POSTS;
  window.renderPostCards = function (el, base) {
    el.innerHTML = POSTS.map(function (p) {
      return '<a class="card" href="' + base + p.slug + '.html"><span class="thumb">' + svg(p.art) + '</span>' +
        '<span class="body"><h3>' + p.title + '</h3><p>' + p.blurb + '</p><span class="meta">' + chips(p.tags) + '<span>' + p.date + '</span></span></span></a>';
    }).join('');
  };
  window.renderNext = function (el, slug) {
    var i = POSTS.map(function (p) { return p.slug; }).indexOf(slug), out = '';
    var a = POSTS[(i - 1 + POSTS.length) % POSTS.length], b = POSTS[(i + 1) % POSTS.length];
    out += '<a href="' + a.slug + '.html"><small>Previous</small>' + a.title + '</a>';
    out += '<a href="' + b.slug + '.html" style="text-align:right"><small>Next</small>' + b.title + '</a>';
    el.innerHTML = out;
  };
  window.renderPostRows = function (el, base) {
    el.innerHTML = POSTS.map(function (p) {
      return '<a class="post-row" href="' + base + p.slug + '.html"><span class="art">' + svg(p.art) + '</span>' +
        '<span><span class="meta" style="font:12.5px var(--sans);color:var(--dim);display:flex;gap:8px;flex-wrap:wrap">' + chips(p.tags) + '<span>' + p.date + '</span></span>' +
        '<h3>' + p.title + '</h3><p>' + p.blurb + '</p></span></a>';
    }).join('');
  };
})();
