/* Linear Equations — core: exact fractions, math rendering, equation engine. */
(function (G) {
  'use strict';
  var MINUS = '\u2212';

  function gcd(a, b) { a = Math.abs(a); b = Math.abs(b); while (b) { var t = a % b; a = b; b = t; } return a; }
  function lcm(a, b) { return a / gcd(a, b) * b; }

  // ---------- Exact rational numbers ----------
  function F(n, d) {
    if (n && typeof n === 'object') return n;
    if (d == null) d = 1;
    if (n % 1 !== 0 || d % 1 !== 0) { n = Math.round(n * 1e6); d = Math.round(d * 1e6); }
    if (d === 0 || !isFinite(n) || !isFinite(d)) throw new Error('bad fraction');
    if (d < 0) { n = -n; d = -d; }
    var g = gcd(n, d) || 1;
    n = n / g; d = d / g;
    if (n === 0) { n = 0; d = 1; }
    return { n: n, d: d };
  }
  var Q = {
    F: F,
    add: function (a, b) { a = F(a); b = F(b); return F(a.n * b.d + b.n * a.d, a.d * b.d); },
    sub: function (a, b) { a = F(a); b = F(b); return F(a.n * b.d - b.n * a.d, a.d * b.d); },
    mul: function (a, b) { a = F(a); b = F(b); return F(a.n * b.n, a.d * b.d); },
    div: function (a, b) { a = F(a); b = F(b); return F(a.n * b.d, a.d * b.n); },
    neg: function (a) { a = F(a); return F(-a.n, a.d); },
    abs: function (a) { a = F(a); return F(Math.abs(a.n), a.d); },
    eq: function (a, b) { a = F(a); b = F(b); return a.n === b.n && a.d === b.d; },
    isInt: function (a) { return F(a).d === 1; },
    zero: function (a) { return F(a).n === 0; },
    sgn: function (a) { a = F(a); return a.n > 0 ? 1 : a.n < 0 ? -1 : 0; },
    val: function (a) { a = F(a); return a.n / a.d; },
    gcd: gcd, lcm: lcm,
    isTerm: function (a) { var d = F(a).d; while (d % 2 === 0) d /= 2; while (d % 5 === 0) d /= 5; return d === 1; },
    nice: function (a, maxDen, maxNum) { a = F(a); return a.d <= (maxDen || 1) && Math.abs(a.n) <= (maxNum || 999); },
    // plain text e.g. "-3/4" or "2.5"
    txt: function (a, dec) { a = F(a); if (a.d === 1) return String(a.n); if (dec && Q.isTerm(a)) return decStr(a); return a.n + '/' + a.d; }
  };
  function decStr(a) {
    a = F(a);
    if (a.d === 1) return String(a.n);
    var k = 0, p = 1;
    while (p % a.d !== 0 && k < 8) { k++; p *= 10; }
    var m = Math.abs(a.n) * (p / a.d);
    var s = String(Math.round(m));
    while (s.length <= k) s = '0' + s;
    s = s.slice(0, s.length - k) + '.' + s.slice(s.length - k);
    return (a.n < 0 ? '-' : '') + s;
  }
  Q.decStr = decStr;

  // ---------- HTML rendering ----------
  function frH(top, bot) { return '<span class="fr"><span class="fn">' + top + '</span><span class="fd">' + bot + '</span></span>'; }
  function magH(a, dec) { // a >= 0
    a = Q.abs(a);
    if (a.d === 1) return String(a.n);
    if (dec && Q.isTerm(a)) return decStr(a);
    return frH(a.n, a.d);
  }
  function numH(a, dec) { a = F(a); return (a.n < 0 ? MINUS : '') + magH(a, dec); }
  function numP(a, dec) { a = F(a); return a.n < 0 ? '(' + numH(a, dec) + ')' : numH(a, dec); }
  function vH(v) { return '<i>' + v + '</i>'; }
  function m(h) { return '<span class="m">' + h + '</span>'; }

  // ---------- Equation terms ----------
  // {t:'x',k,st}  k·v      st: 'coef' (2/3 x) or 'over' (2x/3)
  // {t:'c',k}     constant
  // {t:'g',c,a,b,st}  c·(a·v + b)
  var T = {
    x: function (k, st) { return { t: 'x', k: F(k), st: st || 'coef' }; },
    c: function (k) { return { t: 'c', k: F(k) }; },
    g: function (c, a, b, st) { return { t: 'g', c: F(c), a: F(a), b: F(b), st: st || 'coef' }; }
  };
  function termVal(t, x) {
    if (t.t === 'x') return Q.mul(t.k, x);
    if (t.t === 'c') return t.k;
    return Q.mul(t.c, Q.add(Q.mul(t.a, x), t.b));
  }
  function sideVal(s, x) { var r = F(0); s.forEach(function (t) { r = Q.add(r, termVal(t, x)); }); return r; }
  function collapse(s) { // -> [A, B] for A·v + B
    var A = F(0), B = F(0);
    s.forEach(function (t) {
      if (t.t === 'x') A = Q.add(A, t.k);
      else if (t.t === 'c') B = Q.add(B, t.k);
      else { A = Q.add(A, Q.mul(t.c, t.a)); B = Q.add(B, Q.mul(t.c, t.b)); }
    });
    return [A, B];
  }
  function solveVal(eq) {
    var l = collapse(eq.L), r = collapse(eq.R);
    var A = Q.sub(l[0], r[0]);
    if (Q.zero(A)) return null;
    return Q.div(Q.sub(r[1], l[1]), A);
  }
  function coefH(k, vh, dec, st) { // |k|·v, k>0
    k = Q.abs(k);
    if (st === 'over' && !Q.isInt(k) && !dec) return frH((k.n === 1 ? '' : k.n) + vh, k.d);
    if (Q.eq(k, 1)) return vh;
    return magH(k, dec) + vh;
  }
  function partsH(t, vh, dec) {
    if (t.t === 'c') return { neg: t.k.n < 0, body: magH(t.k, dec) };
    if (t.t === 'x') return { neg: t.k.n < 0, body: coefH(t.k, vh, dec, t.st) };
    var mg = Q.abs(t.c), inner = linH(t.a, t.b, vh, dec);
    var body;
    if (Q.isInt(mg) || dec) body = (Q.eq(mg, 1) ? '' : magH(mg, dec)) + '(' + inner + ')';
    else if (t.st === 'over') body = frH(mg.n === 1 ? inner : mg.n + '(' + inner + ')', mg.d);
    else body = frH(mg.n, mg.d) + '(' + inner + ')';
    return { neg: t.c.n < 0, body: body };
  }
  function linH(a, b, vh, dec) {
    var s = [];
    if (!Q.zero(a)) s.push(T.x(a));
    if (!Q.zero(b)) s.push(T.c(b));
    return sideH(s, vh, dec);
  }
  function sideH(s, vh, dec) {
    if (!s.length) return '0';
    var out = '';
    s.forEach(function (t, i) {
      var p = partsH(t, vh, dec);
      if (i === 0) out += (p.neg ? MINUS : '') + p.body;
      else out += (p.neg ? ' ' + MINUS + ' ' : ' + ') + p.body;
    });
    return out;
  }
  function eqH(eq, vh, dec) { return sideH(eq.L, vh, dec) + ' = ' + sideH(eq.R, vh, dec); }

  function scaleTerm(t, k) {
    if (t.t === 'x') return T.x(Q.mul(t.k, k), 'coef');
    if (t.t === 'c') return T.c(Q.mul(t.k, k));
    return T.g(Q.mul(t.c, k), t.a, t.b, 'coef');
  }
  function expand(s) {
    var r = [];
    s.forEach(function (t) {
      if (t.t !== 'g') { r.push(t); return; }
      var xa = Q.mul(t.c, t.a), cb = Q.mul(t.c, t.b);
      if (!Q.zero(xa)) r.push(T.x(xa));
      if (!Q.zero(cb)) r.push(T.c(cb));
    });
    return r;
  }
  function needsCombine(s) {
    var nx = 0, nc = 0;
    s.forEach(function (t) { if (t.t === 'x') nx++; else if (t.t === 'c') nc++; });
    return nx > 1 || nc > 1;
  }
  function lin2side(A, B) { var s = []; if (!Q.zero(A)) s.push(T.x(A)); if (!Q.zero(B)) s.push(T.c(B)); return s; }
  function dens(s) { var r = []; s.forEach(function (t) { var f = t.t === 'g' ? t.c : t.k; if (f.d > 1) r.push(f.d); }); return r; }

  // Full worked solution
  function solve(eq0, opt) {
    opt = opt || {};
    var dec = !!opt.dec, v = eq0.v, V = vH(v), steps = [], cur = eq0;
    function push(e, why, h) { steps.push({ eq: e, why: why, h: h || eqH(e, V, dec) }); cur = e; }
    // 1. clear fractions
    if (!dec) {
      var ds = dens(cur.L).concat(dens(cur.R));
      if (ds.length) {
        var L = ds.reduce(lcm, 1);
        var uniq = ds.filter(function (d, i) { return ds.indexOf(d) === i; }).sort(function (a, b) { return a - b; });
        var why = 'Multiply every term on both sides by ' + (uniq.length > 1 ? 'the LCD, <b>' + L + '</b> (lowest common denominator of ' + uniq.join(', ') + ')' : '<b>' + L + '</b> to clear the fraction') + '.';
        push({ L: cur.L.map(function (t) { return scaleTerm(t, L); }), R: cur.R.map(function (t) { return scaleTerm(t, L); }), v: v }, why);
      }
    }
    // 2. distribute
    var gs = cur.L.concat(cur.R).filter(function (t) { return t.t === 'g'; });
    if (gs.length) {
      var allOne = gs.every(function (t) { return Q.eq(t.c, 1); });
      var mults = gs.filter(function (t) { return !Q.eq(t.c, 1); }).map(function (t) { return numH(t.c, dec); });
      var onlyNeg = gs.every(function (t) { return Q.eq(t.c, 1) || Q.eq(t.c, -1); });
      var list = mults.length > 1 ? mults.slice(0, -1).join(', ') + ' and ' + mults[mults.length - 1] : mults[0];
      var why2 = allOne ? 'Remove the brackets.' : onlyNeg ? 'Remove the brackets. A ' + MINUS + ' in front of brackets changes the sign of every term inside.' :
        'Distribute: multiply ' + list + ' by each term inside the brackets.';
      push({ L: expand(cur.L), R: expand(cur.R), v: v }, why2);
    }
    // 3. combine like terms
    if (needsCombine(cur.L) || needsCombine(cur.R)) {
      var l = collapse(cur.L), r = collapse(cur.R);
      push({ L: lin2side(l[0], l[1]), R: lin2side(r[0], r[1]), v: v }, 'Combine like terms on each side.');
    }
    var cl = collapse(cur.L), cr = collapse(cur.R);
    var A = cl[0], B = cl[1], C = cr[0], D = cr[1];
    if (Q.zero(A) && !Q.zero(C)) {
      push({ L: cur.R, R: cur.L, v: v }, 'Switch sides so the variable is on the left.');
      var t1 = A, t2 = B; A = C; B = D; C = t1; D = t2;
    }
    if (!Q.zero(C)) {
      var nA = Q.sub(A, C);
      push({ L: lin2side(nA, B), R: lin2side(0, D), v: v },
        (C.n > 0 ? 'Subtract ' : 'Add ') + coefH(C, V, dec) + (C.n > 0 ? ' from' : ' to') + ' both sides (variables on one side).');
      A = nA; C = F(0);
    }
    if (!Q.zero(B)) {
      var nD = Q.sub(D, B);
      push({ L: lin2side(A, 0), R: lin2side(0, nD), v: v },
        (B.n > 0 ? 'Subtract ' + magH(B, dec) + ' from' : 'Add ' + magH(B, dec) + ' to') + ' both sides (constants on the other side).');
      D = nD; B = F(0);
    }
    var ans = Q.div(D, A);
    if (!Q.eq(A, 1)) {
      var fin = { L: [T.x(1)], R: lin2side(0, ans), v: v };
      if (Q.eq(A, -1)) push(fin, 'Multiply both sides by ' + MINUS + '1.');
      else {
        var raw = dec ? numH(D, dec) + ' \u00f7 ' + numP(A, dec) : frH(numH(D), numH(A));
        var same = !dec && Q.isInt(D) && Q.isInt(A) && A.n > 0 && gcd(D.n, A.n) === 1;
        push(fin, 'Divide both sides by ' + numH(A, dec) + '.', V + ' = ' + (same ? '' : raw + ' = ') + numH(ans, dec));
      }
    }
    var ap = '(' + numH(ans, dec) + ')';
    var lv = sideVal(eq0.L, ans), rv = sideVal(eq0.R, ans);
    var check = 'Check ' + V + ' = ' + numH(ans, dec) + ': ' + m(eqH(eq0, ap, dec)) + '<br>Left side = ' + numH(lv, dec) + ', right side = ' + numH(rv, dec) + (Q.eq(lv, rv) ? ' \u2714' : ' \u2716');
    return { steps: steps, ans: ans, check: check, ok: Q.eq(lv, rv), hint: steps.length ? steps[0].why : '' };
  }

  // ---------- Answer parsing ----------
  function parseAns(raw) {
    var s = String(raw || '').replace(/[\u2212\u2013\u2014]/g, '-').replace(/\s+/g, '').replace(/,/g, '.');
    s = s.replace(/^[a-z]=/i, '');
    if (!s) return null;
    var mm = s.match(/^([+-]?)(\d+\.?\d*|\.\d+)(?:\/([+-]?)(\d+\.?\d*|\.\d+))?$/);
    if (!mm) return { bad: true };
    var sign = (mm[1] === '-' ? -1 : 1) * (mm[3] === '-' ? -1 : 1);
    var num = parseFloat(mm[2]);
    if (mm[4] === undefined) return { val: F(sign * num), frac: false };
    var den = parseFloat(mm[4]);
    if (den === 0) return { bad: true };
    var intParts = /^\d+$/.test(mm[2]) && /^\d+$/.test(mm[4]);
    var reduced = intParts ? (gcd(parseInt(mm[2], 10), parseInt(mm[4], 10)) === 1 && parseInt(mm[4], 10) !== 1) : false;
    return { val: F(sign * num, den), frac: true, reduced: reduced, intParts: intParts };
  }
  // -> 'ok' | 'bad' | 'reduce' | 'exact' | 'empty' | 'format'
  function grade(raw, ans) {
    var p = parseAns(raw);
    if (!p) return 'empty';
    if (p.bad) return 'format';
    if (Q.eq(p.val, ans)) {
      if (p.frac && (!p.reduced || !p.intParts)) return 'reduce';
      return 'ok';
    }
    if (!p.frac && !Q.isTerm(ans) && Math.abs(Q.val(p.val) - Q.val(ans)) < 0.011) return 'exact';
    return 'bad';
  }
  // pretty-print what the student typed
  function typedH(raw) {
    var s = String(raw || '').replace(/[\u2212\u2013\u2014]/g, '-').replace(/\s+/g, '');
    var mm = s.match(/^(-?)([^/]+)\/(.+)$/);
    if (mm) return (mm[1] ? MINUS : '') + frH(esc(mm[2].replace(/-/g, MINUS)), esc(mm[3].replace(/-/g, MINUS)));
    return esc(s.replace(/-/g, MINUS));
  }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  G.LEQ = G.LEQ || {};
  var X = G.LEQ;
  X.Q = Q; X.T = T; X.MINUS = MINUS;
  X.frH = frH; X.magH = magH; X.numH = numH; X.numP = numP; X.vH = vH; X.m = m; X.esc = esc;
  X.sideH = sideH; X.eqH = eqH; X.linH = linH; X.sideVal = sideVal; X.termVal = termVal;
  X.collapse = collapse; X.solveVal = solveVal; X.solve = solve;
  X.parseAns = parseAns; X.grade = grade; X.typedH = typedH;
})(typeof window !== 'undefined' ? window : globalThis);
