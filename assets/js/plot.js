// Minimal canvas plotting for the posts. No dependencies.
// var p = new Plot(canvas, {aspect:.5, xlim:[0,1], ylim:[0,1], xlog:false, ylog:false, xlabel:'', ylabel:''}, draw)
// draw(p) is called on every resize; inside it call p.frame() then p.line/p.pt/... in data coordinates.
(function () {
  var COL = { ink: '#22242b', body: '#3f454e', dim: '#7a818c', line: '#e4ddd2', grid: '#efe9de', bg: '#fffdf9',
    acc: '#b1471a', teal: '#1f6f6b', ochre: '#b8862b', slate: '#3d5a80' };
  var SANS = 'ui-sans-serif,-apple-system,BlinkMacSystemFont,"Segoe UI",Helvetica,Arial,sans-serif';

  function Plot(canvas, o, draw) {
    this.c = canvas; this.o = o; this.draw = draw;
    this.m = Object.assign({ l: 58, r: 18, t: 16, b: 46 }, o.margin || {});
    var self = this;
    this.resize();
    if (window.ResizeObserver) new ResizeObserver(function () { self.resize(); }).observe(canvas);
    else window.addEventListener('resize', function () { self.resize(); });
  }
  Plot.COL = COL;
  Plot.sup = function (n) { var m = '⁰¹²³⁴⁵⁶⁷⁸⁹'; return String(n).replace(/-/g, '⁻').replace(/\d/g, function (d) { return m[+d]; }); };
  Plot.prototype.resize = function () {
    var w = this.c.clientWidth || 600, h = Math.round(w * (this.o.aspect || .5));
    if (this.o.minH) h = Math.max(h, this.o.minH);
    var d = window.devicePixelRatio || 1;
    if (this.c.width !== Math.round(w * d) || this.c.height !== Math.round(h * d)) {
      this.c.width = Math.round(w * d); this.c.height = Math.round(h * d); this.c.style.height = h + 'px';
    }
    this.W = w; this.H = h; this.dpr = d;
    this.g = this.c.getContext('2d'); this.g.setTransform(d, 0, 0, d, 0, 0);
    this.small = w < 520;
    if (this.draw) this.draw(this);
  };
  Plot.prototype.redraw = function () { if (this.draw) this.draw(this); };
  function tf(v, lg) { return lg ? Math.log10(v) : v; }
  Plot.prototype.X = function (x) { var o = this.o, a = tf(o.xlim[0], o.xlog), b = tf(o.xlim[1], o.xlog);
    return this.m.l + (tf(x, o.xlog) - a) / (b - a) * (this.W - this.m.l - this.m.r); };
  Plot.prototype.Y = function (y) { var o = this.o, a = tf(o.ylim[0], o.ylog), b = tf(o.ylim[1], o.ylog);
    return this.H - this.m.b - (tf(y, o.ylog) - a) / (b - a) * (this.H - this.m.t - this.m.b); };
  Plot.prototype.invX = function (px) { var o = this.o, a = tf(o.xlim[0], o.xlog), b = tf(o.xlim[1], o.xlog);
    var v = a + (px - this.m.l) / (this.W - this.m.l - this.m.r) * (b - a); return o.xlog ? Math.pow(10, v) : v; };
  Plot.prototype.invY = function (py) { var o = this.o, a = tf(o.ylim[0], o.ylog), b = tf(o.ylim[1], o.ylog);
    var v = a + (this.H - this.m.b - py) / (this.H - this.m.t - this.m.b) * (b - a); return o.ylog ? Math.pow(10, v) : v; };

  function ticks(lim, lg, n) {
    if (lg) { var out = []; for (var e = Math.ceil(Math.log10(lim[0]) - 1e-9); e <= Math.floor(Math.log10(lim[1]) + 1e-9); e++) out.push(Math.pow(10, e)); return out; }
    var span = lim[1] - lim[0], step = Math.pow(10, Math.floor(Math.log10(span / n))), err = span / n / step;
    if (err >= 7.5) step *= 10; else if (err >= 3.5) step *= 5; else if (err >= 1.5) step *= 2;
    var t = [], v = Math.ceil(lim[0] / step - 1e-9) * step;
    for (; v <= lim[1] + 1e-9; v += step) t.push(+v.toFixed(10));
    return t;
  }
  function fmt(v, lg) {
    if (lg) { var e = Math.round(Math.log10(v)); if (e >= -2 && e <= 3) return String(v); return '10^' + e; }
    return Math.abs(v) >= 1e4 ? v.toExponential(0) : String(+v.toPrecision(4));
  }
  Plot.prototype.frame = function () {
    var g = this.g, o = this.o, m = this.m, self = this;
    g.clearRect(0, 0, this.W, this.H);
    g.font = '12px ' + SANS; g.lineWidth = 1;
    var xt = o.xticks || ticks(o.xlim, o.xlog, this.small ? 4 : 7), yt = o.yticks || ticks(o.ylim, o.ylog, 5);
    xt.forEach(function (v) { var x = Math.round(self.X(v)) + .5;
      g.strokeStyle = COL.grid; g.beginPath(); g.moveTo(x, m.t); g.lineTo(x, self.H - m.b); g.stroke();
      g.fillStyle = COL.dim; g.textAlign = 'center'; g.textBaseline = 'top';
      self.label(o.xfmt ? o.xfmt(v) : fmt(v, o.xlog), x, self.H - m.b + 7); });
    yt.forEach(function (v) { var y = Math.round(self.Y(v)) + .5;
      g.strokeStyle = COL.grid; g.beginPath(); g.moveTo(m.l, y); g.lineTo(self.W - m.r, y); g.stroke();
      g.fillStyle = COL.dim; g.textAlign = 'right'; g.textBaseline = 'middle';
      self.label(o.yfmt ? o.yfmt(v) : fmt(v, o.ylog), m.l - 8, y); });
    g.strokeStyle = COL.line; g.beginPath(); g.moveTo(m.l + .5, m.t); g.lineTo(m.l + .5, this.H - m.b + .5); g.lineTo(this.W - m.r, this.H - m.b + .5); g.stroke();
    g.fillStyle = COL.body; g.font = '12.5px ' + SANS;
    if (o.xlabel) { g.textAlign = 'center'; g.textBaseline = 'bottom'; g.fillText(o.xlabel, m.l + (this.W - m.l - m.r) / 2, this.H - 4); }
    if (o.ylabel) { g.save(); g.translate(13, m.t + (this.H - m.t - m.b) / 2); g.rotate(-Math.PI / 2);
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(o.ylabel, 0, 0); g.restore(); }
    g.font = '12px ' + SANS;
  };
  // Draws "10^e" as a superscript.
  Plot.prototype.label = function (s, x, y) {
    var g = this.g, i = s.indexOf('^');
    if (i < 0) { g.fillText(s, x, y); return; }
    var base = s.slice(0, i), ex = s.slice(i + 1), wb = g.measureText(base).width;
    g.font = '9.5px ' + SANS; var we = g.measureText(ex).width; g.font = '12px ' + SANS;
    var al = g.textAlign, x0 = al === 'center' ? x - (wb + we) / 2 : al === 'right' ? x - wb - we : x;
    g.textAlign = 'left'; g.fillText(base, x0, y);
    g.font = '9.5px ' + SANS; g.fillText(ex, x0 + wb, y - 5); g.font = '12px ' + SANS; g.textAlign = al;
  };
  Plot.prototype.clip = function (on) {
    var g = this.g, m = this.m;
    if (on) { g.save(); g.beginPath(); g.rect(m.l, m.t - 2, this.W - m.l - m.r, this.H - m.t - m.b + 2); g.clip(); } else g.restore();
  };
  Plot.prototype.line = function (xs, ys, s) {
    s = s || {}; var g = this.g, first = true;
    g.strokeStyle = s.color || COL.ink; g.lineWidth = s.width || 2; g.setLineDash(s.dash || []); g.globalAlpha = s.alpha == null ? 1 : s.alpha;
    g.lineJoin = 'round'; g.beginPath();
    for (var i = 0; i < xs.length; i++) { if (!isFinite(ys[i])) { first = true; continue; }
      var x = this.X(xs[i]), y = this.Y(ys[i]); if (first) { g.moveTo(x, y); first = false; } else g.lineTo(x, y); }
    g.stroke(); g.setLineDash([]); g.globalAlpha = 1;
  };
  Plot.prototype.area = function (xs, ys, base, s) {
    s = s || {}; var g = this.g; g.fillStyle = s.color || COL.acc; g.globalAlpha = s.alpha == null ? .15 : s.alpha;
    g.beginPath(); g.moveTo(this.X(xs[0]), this.Y(base));
    for (var i = 0; i < xs.length; i++) g.lineTo(this.X(xs[i]), this.Y(ys[i]));
    g.lineTo(this.X(xs[xs.length - 1]), this.Y(base)); g.closePath(); g.fill(); g.globalAlpha = 1;
  };
  Plot.prototype.bars = function (xs, ys, s) {
    s = s || {}; var g = this.g, w = s.w || 4; g.fillStyle = s.color || COL.slate; g.globalAlpha = s.alpha == null ? .8 : s.alpha;
    for (var i = 0; i < xs.length; i++) { if (!ys[i]) continue;
      var x = this.X(xs[i]), y0 = this.Y(s.base || 0), y1 = this.Y(ys[i]);
      g.fillRect(x - w / 2, Math.min(y0, y1), w, Math.abs(y1 - y0)); }
    g.globalAlpha = 1;
  };
  Plot.prototype.pt = function (x, y, s) {
    s = s || {}; var g = this.g; g.beginPath(); g.arc(this.X(x), this.Y(y), s.r || 5, 0, Math.PI * 2);
    g.fillStyle = s.fill || s.color || COL.acc; g.fill();
    if (s.stroke) { g.lineWidth = s.lw || 2; g.strokeStyle = s.stroke; g.stroke(); }
  };
  Plot.prototype.text = function (x, y, str, s) {
    s = s || {}; var g = this.g; g.fillStyle = s.color || COL.body; g.font = (s.weight || '') + ' ' + (s.size || 12.5) + 'px ' + SANS;
    g.textAlign = s.align || 'left'; g.textBaseline = s.base || 'middle';
    var px = s.px ? x : this.X(x), py = s.px ? y : this.Y(y);
    if (s.halo) { g.lineWidth = 4; g.lineJoin = 'round'; g.miterLimit = 2; g.strokeStyle = COL.bg; g.strokeText(str, px + (s.dx || 0), py + (s.dy || 0)); }
    g.fillText(str, px + (s.dx || 0), py + (s.dy || 0)); g.font = '12px ' + SANS;
  };
  window.Plot = Plot;
})();
