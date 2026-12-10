/* Linear Equations — question generators. */
(function (G) {
  'use strict';
  var X = G.LEQ, Q = X.Q, T = X.T, F = Q.F, M = X.MINUS;
  var numH = X.numH, numP = X.numP, frH = X.frH, vH = X.vH, m = X.m, eqH = X.eqH;

  function ri(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
  function rnz(a, b) { var x; do { x = ri(a, b); } while (x === 0); return x; }
  function pick(a) { return a[Math.floor(Math.random() * a.length)]; }
  function sgn() { return Math.random() < 0.5 ? -1 : 1; }
  function shuffle(a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function retry(fn) { for (var i = 0; i < 20000; i++) { var r = fn(); if (r) return r; } throw new Error('generator failed'); }
  function rfrac(maxN, maxD) { return retry(function () { var f = F(rnz(-maxN, maxN), ri(2, maxD)); return f.d > 1 ? f : null; }); }
  function rpos(maxN, maxD) { return retry(function () { var f = F(ri(1, maxN), ri(2, maxD)); return f.d > 1 ? f : null; }); }

  // integer tokens for arithmetic display
  function n1(x) { return x < 0 ? M + Math.abs(x) : String(x); }             // first in line
  function nP(x) { return x < 0 ? '(' + M + Math.abs(x) + ')' : String(x); } // after an operator
  function plusH(x) { return x < 0 ? ' ' + M + ' ' + Math.abs(x) : ' + ' + x; }
  function minusH(x) { return ' ' + M + ' ' + nP(x); }
  // fraction tokens
  function fT(f, first) { f = F(f); if (f.n < 0 && !first) return '(' + numH(f) + ')'; return numH(f); }
  function overH(num, den) { return frH((num < 0 ? M : '') + Math.abs(num), den); }

  // ---------- question builders ----------
  function eqQ(eq, o) {
    o = o || {};
    var sol = X.solve(eq, { dec: o.dec });
    if (!sol.ok) return null;
    var V = vH(eq.v);
    var start = { h: eqH(eq, V, o.dec), why: 'Start with the equation.' };
    var q = {
      kind: 'num', eq: eq, eqAns: sol.ans, ans: o.ans || sol.ans, dec: !!o.dec,
      instr: o.instr || ('Solve for ' + V + '.'),
      prompt: o.prompt || m(eqH(eq, V, o.dec)),
      steps: (o.pre || []).concat(o.noStart ? [] : [start]).concat(sol.steps).concat(o.post || []),
      check: o.noCheck ? '' : sol.check, hint: o.hint || sol.hint, unit: o.unit || '', svg: o.svg || '',
      short: o.short || null
    };
    q.ansH = numH(q.ans, q.dec);
    return q;
  }
  function flip(eq) { return { L: eq.R, R: eq.L, v: eq.v }; }
  function EQ(eq, lv, o) {
    o = o || {};
    var a = X.solveVal(eq);
    if (a === null || Q.zero(a)) return null;
    if (o.dec) { if (100 % a.d !== 0 || Math.abs(Q.val(a)) > (o.maxNum || 60)) return null; }
    else if (!Q.nice(a, o.maxDen || 1, o.maxNum || 60)) return null;
    if (!o.dec && !Q.isInt(a) && Math.random() > (o.fracP || 0.4)) return null;
    if (lv === 'B' && !o.noFlip && Math.random() < 0.4) eq = flip(eq);
    return eqQ(eq, o);
  }
  function arith(prompt, ans, steps, plain, instr) {
    return { kind: 'num', ans: F(ans), ansH: numH(ans), prompt: m(prompt), instr: instr || 'Evaluate. Use the order of operations.', steps: steps, plain: plain, hint: steps[0].why, check: '' };
  }
  function st(why, h) { return { why: why, h: h }; }

  // ================= WARM-UP 1: integer operations =================
  var W1 = [
    function () { var a = rnz(-9, 9), b = ri(-9, 9), c = rnz(-9, 9), d = rnz(-20, 20); if (Math.abs(a) === 1) return null;
      var r1 = b - c, r2 = a * r1, ans = r2 + d;
      var e = n1(a) + ' \u00d7 (' + n1(b) + minusH(c) + ')' + plusH(d);
      return arith(e, ans, [st('Brackets first.', m('(' + n1(b) + minusH(c) + ') = ' + n1(r1))), st('Multiply.', m(n1(a) + ' \u00d7 ' + nP(r1) + ' = ' + n1(r2))), st(d < 0 ? 'Subtract.' : 'Add.', m(n1(r2) + plusH(d) + ' = ' + n1(ans)))], '(' + a + ')*((' + b + ')-(' + c + '))+(' + d + ')'); },
    function () { var a = rnz(-20, 20), b = rnz(-9, 9), c = rnz(-9, 9); var p = b * c, ans = a - p;
      return arith(n1(a) + ' ' + M + ' ' + nP(b) + ' \u00d7 ' + nP(c), ans, [st('Multiply before subtracting.', m(nP(b) + ' \u00d7 ' + nP(c) + ' = ' + n1(p))), st('Subtract.', m(n1(a) + minusH(p) + ' = ' + n1(ans)))], '(' + a + ')-(' + b + ')*(' + c + ')'); },
    function () { var c = rnz(-6, 6); if (Math.abs(c) < 2) return null; var s = c * rnz(-8, 8), a = ri(-15, 15), b = s - a, d = rnz(-12, 12); if (b === 0) return null;
      var q1 = s / c, ans = q1 - d;
      return arith('(' + n1(a) + plusH(b) + ') \u00f7 ' + nP(c) + minusH(d), ans, [st('Brackets first.', m('(' + n1(a) + plusH(b) + ') = ' + n1(s))), st('Divide.', m(n1(s) + ' \u00f7 ' + nP(c) + ' = ' + n1(q1))), st('Subtract.', m(n1(q1) + minusH(d) + ' = ' + n1(ans)))], '((' + a + ')+(' + b + '))/(' + c + ')-(' + d + ')'); },
    function () { var a = ri(2, 6), b = rnz(-9, 9), c = rnz(-9, 9); var sq = a * a, p = b * c, ans = sq - p;
      return arith('(' + M + a + ')<sup>2</sup>' + minusH(b) + ' \u00d7 ' + nP(c), ans, [st('Exponent first: (\u2212' + a + ')<sup>2</sup> = (\u2212' + a + ') \u00d7 (\u2212' + a + ').', m('(' + M + a + ')<sup>2</sup> = ' + sq)), st('Multiply.', m(nP(b) + ' \u00d7 ' + nP(c) + ' = ' + n1(p))), st('Subtract.', m(sq + minusH(p) + ' = ' + n1(ans)))], '(' + (-a) + ')**2-(' + b + ')*(' + c + ')'); },
    function () { var a = ri(2, 6), b = rnz(-9, 9), c = rnz(-9, 9); var sq = -a * a, p = b * c, ans = sq + p;
      return arith(M + a + '<sup>2</sup> + ' + nP(b) + ' \u00d7 ' + nP(c), ans, [st('Careful: ' + M + a + '<sup>2</sup> means ' + M + '(' + a + ' \u00d7 ' + a + '). Only the ' + a + ' is squared.', m(M + a + '<sup>2</sup> = ' + n1(sq))), st('Multiply.', m(nP(b) + ' \u00d7 ' + nP(c) + ' = ' + n1(p))), st('Add.', m(n1(sq) + ' + ' + nP(p) + ' = ' + n1(ans)))], '-(' + a + '**2)+(' + b + ')*(' + c + ')'); },
    function () { var a = rnz(-12, 12), b = rnz(-9, 9), c = rnz(-9, 9); if (Math.abs(c) < 2 || Math.abs(a) < 2) return null; var p = a * b; if (p % c) return null; var ans = p / c;
      return arith(n1(a) + ' \u00d7 ' + nP(b) + ' \u00f7 ' + nP(c), ans, [st('Multiply and divide from left to right.', m(n1(a) + ' \u00d7 ' + nP(b) + ' = ' + n1(p))), st('Divide.', m(n1(p) + ' \u00f7 ' + nP(c) + ' = ' + n1(ans)))], '(' + a + ')*(' + b + ')/(' + c + ')'); },
    function () { var a = rnz(-15, 15), b = ri(-9, 9), c = rnz(-9, 9), d = rnz(-6, 6); if (Math.abs(d) < 2) return null; var r1 = b - c, r2 = r1 * d, ans = a - r2;
      return arith(n1(a) + ' ' + M + ' (' + n1(b) + minusH(c) + ') \u00d7 ' + nP(d), ans, [st('Brackets first.', m('(' + n1(b) + minusH(c) + ') = ' + n1(r1))), st('Multiply.', m(nP(r1) + ' \u00d7 ' + nP(d) + ' = ' + n1(r2))), st('Subtract.', m(n1(a) + minusH(r2) + ' = ' + n1(ans)))], '(' + a + ')-((' + b + ')-(' + c + '))*(' + d + ')'); },
    function () { var a = ri(-9, 9), b = rnz(-9, 9), c = ri(-9, 9), d = rnz(-9, 9); var r1 = a - b, r2 = c + d, ans = r1 * r2; if (!r1 || !r2) return null;
      return arith('(' + n1(a) + minusH(b) + ')(' + n1(c) + plusH(d) + ')', ans, [st('Work out each bracket first.', m('(' + n1(a) + minusH(b) + ') = ' + n1(r1) + ' and (' + n1(c) + plusH(d) + ') = ' + n1(r2))), st('Multiply (brackets side by side mean multiply).', m(nP(r1) + ' \u00d7 ' + nP(r2) + ' = ' + n1(ans)))], '((' + a + ')-(' + b + '))*((' + c + ')+(' + d + '))'); }
  ];

  // ================= WARM-UP 2: fraction operations =================
  function addLines(p, r, sub, first) { // returns {lines, res}
    var L = Q.lcm(p.d, r.d), a = p.n * (L / p.d), b = r.n * (L / r.d), sum = sub ? a - b : a + b, res = F(sum, L);
    var opH = sub ? ' ' + M + ' ' : ' + ';
    var lines = [];
    if (p.d !== r.d || p.d !== L) lines.push(st('Use a common denominator, ' + L + '.', m((first || (fT(p, true) + opH + fT(r))) + ' = ' + overH(a, L) + opH + (b < 0 ? '(' + overH(b, L) + ')' : overH(b, L)))));
    lines.push(st(sub ? 'Subtract the numerators. Keep the denominator.' : 'Add the numerators. Keep the denominator.', m('= ' + overH(sum, L))));
    if (!(res.d === L && Math.abs(res.n) === Math.abs(sum))) lines.push(st('Reduce to lowest terms.', m('= ' + numH(res))));
    return { lines: lines, res: res };
  }
  function mulLines(p, r, lead) {
    var top = p.n * r.n, bot = p.d * r.d, res = F(top, bot);
    var lines = [st('Multiply the numerators and multiply the denominators.', m((lead || (fT(p, true) + ' \u00d7 ' + fT(r))) + ' = ' + overH(top, bot)))];
    if (!(res.d === bot)) lines.push(st('Reduce to lowest terms.', m('= ' + numH(res))));
    return { lines: lines, res: res };
  }
  function pl(f) { f = F(f); return '(' + f.n + '/' + f.d + ')'; }
  var W2 = [
    function () { var p = rfrac(9, 9), r = rfrac(9, 9); if (p.d === r.d) return null; var A = addLines(p, r, false);
      return arith(fT(p, true) + ' + ' + fT(r), A.res, A.lines, pl(p) + '+' + pl(r), 'Add. Give your answer in lowest terms.'); },
    function () { var p = rfrac(9, 9), r = rfrac(9, 9); if (p.d === r.d) return null; var A = addLines(p, r, true);
      return arith(fT(p, true) + ' ' + M + ' ' + fT(r), A.res, A.lines, pl(p) + '-' + pl(r), 'Subtract. Give your answer in lowest terms.'); },
    function () { var p = rfrac(9, 9), r = rfrac(9, 9); var A = mulLines(p, r); if (Q.isInt(A.res)) return null;
      return arith(fT(p, true) + ' \u00d7 ' + fT(r), A.res, A.lines, pl(p) + '*' + pl(r), 'Multiply. Give your answer in lowest terms.'); },
    function () { var p = rfrac(9, 9), r = rfrac(9, 9); var rr = F(r.d, r.n);
      var first = st('Dividing by a fraction means multiplying by its reciprocal (flip it).', m(fT(p, true) + ' \u00f7 ' + fT(r) + ' = ' + fT(p, true) + ' \u00d7 ' + fT(rr)));
      var A = mulLines(p, rr, ''); A.lines[0].h = m('= ' + overH(p.n * rr.n, p.d * rr.d));
      return arith(fT(p, true) + ' \u00f7 ' + fT(r), A.res, [first].concat(A.lines), pl(p) + '/' + pl(r), 'Divide. Give your answer in lowest terms.'); },
    function () { var a = rnz(-6, 6), p = rfrac(9, 9), sub = Math.random() < 0.5; var A = addLines(F(a), p, sub);
      var e = n1(a) + (sub ? ' ' + M + ' ' : ' + ') + fT(p);
      A.lines[0] = st('Write ' + n1(a) + ' as a fraction with denominator ' + p.d + '.', m(e + ' = ' + overH(a * p.d, p.d) + (sub ? ' ' + M + ' ' : ' + ') + fT(p)));
      return arith(e, A.res, A.lines, '(' + a + ')' + (sub ? '-' : '+') + pl(p), 'Evaluate. Give your answer in lowest terms.'); },
    function () { // p ÷ r + (s × t)
      var p = rfrac(6, 6), r = rfrac(6, 6), s = rfrac(6, 6), t = rfrac(6, 6);
      var d1 = Q.div(p, r), m2 = Q.mul(s, t), res = Q.add(d1, m2);
      if (!Q.nice(d1, 12, 30) || !Q.nice(m2, 12, 30) || !Q.nice(res, 24, 60)) return null;
      var e = fT(p, true) + ' \u00f7 ' + fT(r) + ' + (' + fT(s, true) + ' \u00d7 ' + fT(t) + ')';
      var lines = [st('Order of operations: do the division and the bracket (multiplication) before adding.', m(fT(p, true) + ' \u00f7 ' + fT(r) + ' = ' + fT(p, true) + ' \u00d7 ' + fT(F(r.d, r.n)) + ' = ' + numH(d1))),
        st('Multiply inside the bracket.', m(fT(s, true) + ' \u00d7 ' + fT(t) + ' = ' + numH(m2)))];
      var A = addLines(d1, m2, false);
      A.lines[0] && (A.lines[0].h = A.lines[0].h.replace('<span class="m">', '<span class="m">' + fT(d1, true) + ' + ' + fT(m2) + ' '));
      if (A.lines[0] && A.lines[0].why.indexOf('common') < 0) A.lines.unshift(st('Now add.', m(fT(d1, true) + ' + ' + fT(m2))));
      return arith(e, res, lines.concat(A.lines), pl(p) + '/' + pl(r) + '+(' + pl(s) + '*' + pl(t) + ')', 'Evaluate. Give your answer in lowest terms.'); },
    function () { // a − b × (p)²
      var a = rnz(-4, 4), b = ri(2, 5), p = rpos(4, 5); if (Math.random() < 0.5) p = Q.neg(p);
      var sq = Q.mul(p, p), pr = Q.mul(b, sq), res = Q.sub(a, pr);
      var e = n1(a) + ' ' + M + ' ' + b + ' \u00d7 (' + numH(p) + ')<sup>2</sup>';
      var lines = [st('Exponent first: square the top and the bottom' + (p.n < 0 ? ' (a negative squared is positive)' : '') + '.', m('(' + numH(p) + ')<sup>2</sup> = ' + numH(sq))),
        st('Multiply.', m(b + ' \u00d7 ' + numH(sq) + ' = ' + numH(pr)))];
      var A = addLines(F(a), pr, true);
      A.lines[0] = st('Write ' + n1(a) + ' over ' + pr.d + ' and subtract.', m(n1(a) + ' ' + M + ' ' + numH(pr) + ' = ' + overH(a * pr.d, pr.d) + ' ' + M + ' ' + numH(pr)));
      if (Q.isInt(pr)) A.lines = [st('Subtract.', m(n1(a) + ' ' + M + ' ' + numH(pr) + ' = ' + numH(res)))];
      return arith(e, res, lines.concat(A.lines), '(' + a + ')-' + b + '*' + pl(p) + '**2', 'Evaluate. Give your answer in lowest terms.'); },
    function () { var p = rfrac(9, 9), r = rfrac(9, 9), s = rfrac(9, 9); if (p.d === r.d && r.d === s.d || Q.eq(r, s) || Q.eq(p, s)) return null;
      var L = Q.lcm(Q.lcm(p.d, r.d), s.d); if (L > 36) return null; var res = Q.sub(Q.add(p, r), s);
      var a = p.n * L / p.d, b = r.n * L / r.d, c = s.n * L / s.d;
      var e = fT(p, true) + ' + ' + fT(r) + ' ' + M + ' ' + fT(s);
      var lines = [st('Use a common denominator for all three, ' + L + '.', m(e + ' = ' + overH(a, L) + ' + ' + (b < 0 ? '(' + overH(b, L) + ')' : overH(b, L)) + ' ' + M + ' ' + (c < 0 ? '(' + overH(c, L) + ')' : overH(c, L)))),
        st('Combine the numerators, left to right.', m('= ' + overH(a + b - c, L)))];
      if (res.d !== L) lines.push(st('Reduce to lowest terms.', m('= ' + numH(res))));
      return arith(e, res, lines, pl(p) + '+' + pl(r) + '-' + pl(s), 'Evaluate. Give your answer in lowest terms.'); }
  ];

  // ================= WARM-UP 3: first equations (integers) =================
  var W3 = [
    function (v) { var a = rnz(-15, 15), x0 = rnz(-12, 12); return EQ({ L: [T.x(1), T.c(a)], R: [T.c(x0 + a)], v: v }, 'A'); },
    function (v) { var a = rnz(-9, 9), x0 = rnz(-12, 12); if (Math.abs(a) < 2) return null; return EQ({ L: [T.x(a)], R: [T.c(a * x0)], v: v }, 'A'); },
    function (v) { var a = rnz(-9, 9), b = rnz(-20, 20), x0 = rnz(-10, 10); if (Math.abs(a) < 2) return null; return EQ({ L: [T.x(a), T.c(b)], R: [T.c(a * x0 + b)], v: v }, 'A'); },
    function (v) { var a = ri(2, 9), b = rnz(-20, 20), x0 = rnz(-10, 10); return EQ({ L: [T.c(b), T.x(-a)], R: [T.c(b - a * x0)], v: v }, 'A'); },
    function (v) { var a = rnz(-6, 6), b = rnz(-9, 9), x0 = rnz(-10, 10); if (Math.abs(a) < 2) return null; return EQ({ L: [T.g(a, 1, b)], R: [T.c(a * (x0 + b))], v: v }, 'A'); },
    function (v) { var a = rnz(-6, 9), c = rnz(-6, 9), b = rnz(-12, 12), x0 = rnz(-8, 8); if (a === c) return null; return EQ({ L: [T.x(a), T.c(b)], R: [T.x(c), T.c(a * x0 + b - c * x0)], v: v }, 'A'); },
    function (v) { var b = rnz(-15, 15), x0 = rnz(-12, 12); return EQ({ L: [T.c(b), T.x(-1)], R: [T.c(b - x0)], v: v }, 'A'); }
  ];

  // ================= T1: two-step equations =================
  var T1 = [
    function (v, lv) { var a = rnz(-9, 9); if (Math.abs(a) < 2) return null; return EQ({ L: [T.x(a), T.c(rnz(-20, 20))], R: [T.c(rnz(-20, 20))], v: v }, lv, { maxDen: 9 }); },
    function (v, lv) { var a = ri(2, 9) * sgn(), b = rnz(-15, 15), x0 = Math.abs(a) * rnz(-8, 8); return EQ({ L: [T.x(F(1, a), 'over'), T.c(b)], R: [T.c(x0 / Math.abs(a) * (a < 0 ? -1 : 1) + b)], v: v }, lv); },
    function (v, lv) { var p = ri(1, 7), q = ri(2, 6); if (Q.gcd(p, q) !== 1) return null; var b = rnz(-12, 12), c = rnz(-12, 12); return EQ({ L: [T.c(b), T.x(F(-p, q), 'over')], R: [T.c(c)], v: v }, lv, { maxDen: 9 }); },
    function (v, lv) { var b = ri(2, 9), a = rnz(-12, 12), c = rnz(-9, 9); return EQ({ L: [T.g(F(1, b), 1, a, 'over')], R: [T.c(c)], v: v }, lv); },
    function (v, lv) { var a = ri(2, 9) * sgn(), p = rpos(5, 6); if (Math.random() < 0.5) p = Q.neg(p); var r = rfrac(9, 6);
      return EQ({ L: [T.x(a), T.c(p)], R: [T.c(r)], v: v }, lv, { maxDen: 24, fracP: 1 }); },
    function (v, lv) { var a = rnz(-9, 9); if (Math.abs(a) < 2) return null; return EQ({ L: [T.c(rnz(-25, 25))], R: [T.x(a), T.c(rnz(-20, 20))], v: v }, lv, { maxDen: 9, noFlip: true }); }
  ];
  // ================= T2: distributive property =================
  var T2 = [
    function (v, lv) { var a = rnz(-8, 8); if (Math.abs(a) < 2) return null; return EQ({ L: [T.g(a, 1, rnz(-9, 9))], R: [T.c(rnz(-30, 30))], v: v }, lv, { maxDen: 8 }); },
    function (v, lv) { var b = rnz(-9, 9), x0 = rnz(-10, 10); return EQ({ L: [T.g(-1, 1, b)], R: [T.c(-(x0 + b))], v: v }, lv); },
    function (v, lv) { var a = rnz(-6, 6), b = rnz(-5, 5), c = rnz(-9, 9), x0 = rnz(-8, 8); if (Math.abs(a) < 2 || Math.abs(b) < 2) return null; return EQ({ L: [T.g(a, b, c)], R: [T.c(a * (b * x0 + c))], v: v }, lv, { maxNum: 200 }); },
    function (v, lv) { var a = rnz(-6, 6), b = rnz(-5, 5), c = rnz(-9, 9), d = rnz(-15, 15), x0 = rnz(-8, 8); if (Math.abs(a) < 2) return null; return EQ({ L: [T.g(a, b, c), T.c(d)], R: [T.c(a * (b * x0 + c) + d)], v: v }, lv); },
    function (v, lv) { var a = rnz(-6, 6), b = rnz(-9, 9), c = rnz(-6, 6), d = rnz(-9, 9), x0 = rnz(-8, 8); if (a + c === 0 || Math.abs(a) < 2 || Math.abs(c) < 2) return null; return EQ({ L: [T.g(a, 1, b), T.g(c, 1, d)], R: [T.c(a * (x0 + b) + c * (x0 + d))], v: v }, lv); },
    function (v, lv) { var a = rnz(-7, 7), b = rnz(-9, 9), c = rnz(-12, 12); if (Math.abs(a) < 2) return null; return EQ({ L: [T.c(rnz(-30, 30))], R: [T.g(a, 1, b), T.c(c)], v: v }, lv, { maxDen: 7, noFlip: true }); }
  ];
  // ================= T3: variables on both sides =================
  var T3 = [
    function (v, lv) { var a = rnz(-9, 9), c = rnz(-9, 9); if (a === c) return null; return EQ({ L: [T.x(a), T.c(rnz(-20, 20))], R: [T.x(c), T.c(rnz(-20, 20))], v: v }, lv, { maxDen: 6 }); },
    function (v, lv) { var a = rnz(-6, 6), b = rnz(-9, 9), c = rnz(-9, 9), x0 = rnz(-8, 8); if (Math.abs(a) < 2 || a === c) return null; return EQ({ L: [T.g(a, 1, b)], R: [T.x(c), T.c(a * (x0 + b) - c * x0)], v: v }, lv); },
    function (v, lv) { var a = rnz(-7, 7), b = rnz(-4, 4), c = rnz(-9, 9), d = rnz(-9, 9); if (Math.abs(a) < 2 || Math.abs(b) < 2) return null; return EQ({ L: [T.g(a, b, c)], R: [T.x(d)], v: v }, lv, { maxDen: 9 }); },
    function (v, lv) { var a = rnz(-6, 6), c = rnz(-6, 6); if (a === c || Math.abs(a) < 2 || Math.abs(c) < 2) return null; return EQ({ L: [T.g(a, 1, rnz(-9, 9))], R: [T.g(c, 1, rnz(-9, 9))], v: v }, lv, { maxDen: 6 }); },
    function (v, lv) { // p − (qx − r) + s(tx + u) = v(wx + y) + zx
      var s = rnz(-4, 4), vv = rnz(-4, 4); if (Math.abs(s) < 2 || Math.abs(vv) < 2) return null;
      return EQ({ L: [T.c(ri(1, 9)), T.g(-1, ri(2, 5), -ri(1, 9)), T.g(s, rnz(-5, 5), rnz(-6, 6))], R: [T.g(vv, rnz(-5, 5), rnz(-6, 6)), T.x(rnz(-5, 5))], v: v }, lv, { maxDen: 9 }); },
    function (v, lv) { var a = rnz(-9, 9), c = rnz(-9, 9), d = rnz(-9, 9); if (a - c === d) return null; return EQ({ L: [T.x(a), T.c(rnz(-15, 15)), T.x(-c)], R: [T.x(d), T.c(rnz(-15, 15))], v: v }, lv, { maxDen: 6 }); }
  ];
  // ================= T4: equations with fractions =================
  var T4 = [
    function (v, lv) { var a = ri(2, 6), b = ri(2, 6); if (a === b) return null; var s = sgn(), L = Q.lcm(a, b), x0 = L * rnz(-4, 4);
      var c = x0 / a + s * x0 / b; if (!c) return null; return EQ({ L: [T.x(F(1, a), 'over'), T.x(F(s, b), 'over')], R: [T.c(c)], v: v }, lv, { maxNum: 120 }); },
    function (v, lv) { var k = rfrac(5, 6), r = rfrac(7, 6), x0 = Math.random() < 0.6 ? F(rnz(-8, 8)) : rfrac(7, 4); var t = Q.add(Q.mul(k, x0), r);
      if (!Q.nice(t, 12, 40) || Q.isInt(t) && Math.random() < 0.5) return null; return EQ({ L: [T.x(k), T.c(r)], R: [T.c(t)], v: v }, lv, { maxDen: 9 }); },
    function (v, lv) { var p = ri(1, 7), q = ri(2, 6); if (Q.gcd(p, q) !== 1) return null; var r = rfrac(5, 6);
      return EQ({ L: [T.c(r), T.x(F(-p, q), 'over')], R: [T.c(rnz(-9, 9))], v: v }, lv, { maxDen: 9 }); },
    function (v, lv) { var b = ri(2, 6), e = ri(2, 6), c = rnz(-4, 4); if (b === e) return null; return EQ({ L: [T.g(F(1, b), 1, rnz(-9, 9), 'over')], R: [T.g(F(1, e), c, rnz(-9, 9), 'over')], v: v }, lv, { maxDen: 6 }); },
    function (v, lv) { var c = ri(2, 5), f = ri(2, 5); if (c === f) return null; return EQ({ L: [T.g(F(-1, c), ri(1, 5), -ri(1, 9), 'over')], R: [T.g(F(1, f), rnz(-5, 5), rnz(-9, 9), 'over')], v: v }, lv, { maxDen: 9 }); },
    function (v, lv) { var k = rfrac(5, 6); return EQ({ L: [T.g(k, 1, rnz(-9, 9))], R: [T.c(rfrac(9, 6))], v: v }, lv, { maxDen: 9 }); },
    function (v, lv) { var k = rpos(4, 6), j = rpos(4, 6); if (k.d === j.d) return null; return EQ({ L: [T.g(k, rnz(-5, 5), rnz(-6, 6))], R: [T.g(j, rnz(-5, 5), rnz(-6, 6))], v: v }, lv, { maxDen: 9 }); },
    function (v, lv) { var a = rfrac(5, 6), c = rfrac(5, 6); if (Q.eq(a, c)) return null; return EQ({ L: [T.x(a), T.c(rfrac(5, 6))], R: [T.x(c), T.c(rfrac(5, 6))], v: v }, lv, { maxDen: 9 }); }
  ];
  // ================= T5: equations with decimals =================
  var DA = [0.2, 0.4, 0.5, 0.6, 0.8, 1.2, 1.5, 2.5, 0.25, 0.75, 1.25, 3.5];
  function rd1(lo, hi) { return rnz(lo * 10, hi * 10) / 10; }
  function rx0() { return Math.random() < 0.6 ? rnz(-12, 12) : rnz(-12, 12) + 0.5 * sgn(); }
  var D = { dec: true };
  function DEQ(eq, lv) { return EQ(eq, lv, { dec: true, maxNum: 100 }); }
  var T5 = [
    function (v, lv) { var a = pick(DA) * sgn(), b = rd1(-20, 20), x0 = rx0(); return DEQ({ L: [T.x(a), T.c(b)], R: [T.c(F(a * x0 + b))], v: v }, lv); },
    function (v, lv) { var a = pick([1.2, 0.5, 2.5, 1.5, 0.4, 0.8, 2]) * sgn(), b = pick([0.2, 0.4, 0.5, 2, 4]) * sgn(), d = rnz(-500, 500) / 100, x0 = rnz(-20, 20) / 2;
      var c = Q.mul(F(a), Q.add(Q.mul(F(b), F(x0)), F(d))); if (100 % c.d) return null; return DEQ({ L: [T.c(c)], R: [T.g(a, b, d)], v: v }, lv); },
    function (v, lv) { var a = pick(DA) * sgn(), c = pick(DA) * sgn(), b = rd1(-15, 15), x0 = rx0(); if (a === c) return null;
      var d = Q.sub(Q.add(Q.mul(F(a), F(x0)), F(b)), Q.mul(F(c), F(x0))); if (Q.zero(d)) return null; return DEQ({ L: [T.x(a), T.c(b)], R: [T.x(c), T.c(d)], v: v }, lv); },
    function (v, lv) { var a = pick([0.5, 1.5, 2.5, 0.2, 0.4, 1.2]) * sgn(), b = rd1(-9, 9), c = pick(DA) * sgn(), x0 = rx0(); if (a === c) return null;
      var d = Q.sub(Q.mul(F(a), Q.add(F(x0), F(b))), Q.mul(F(c), F(x0))); if (Q.zero(d) || 100 % d.d) return null; return DEQ({ L: [T.g(a, 1, b)], R: [T.x(c), T.c(d)], v: v }, lv); },
    function (v, lv) { var a = pick([0.5, 1.5, 2.5, 0.25, 0.4]) * sgn(), b = rnz(-9, 9), c = rd1(-9, 9), x0 = rx0();
      var r = Q.add(Q.mul(F(a), Q.add(F(x0), F(b))), F(c)); return DEQ({ L: [T.g(a, 1, b), T.c(c)], R: [T.c(r)], v: v }, lv); }
  ];

  // ================= T6: first step & error analysis (multiple choice) =================
  function mc(prompt, choices, correctIdx, steps, instr, extra) {
    var order = shuffle(choices.map(function (c, i) { return i; }));
    var ch = order.map(function (i) { return choices[i]; });
    var q = { kind: 'mc', prompt: prompt, instr: instr, choices: ch, correct: order.indexOf(correctIdx), steps: steps, check: (extra && extra.check) || '', hint: (extra && extra.hint) || '' };
    q.ansH = ch[q.correct];
    return q;
  }
  function solStepsFor(eq, dec) { var s = X.solve(eq, { dec: dec }); return { steps: [st('Start with the equation.', eqH(eq, vH(eq.v), dec))].concat(s.steps), check: s.check, ans: s.ans }; }
  var T6 = [
    function (v) { // first step: ax + b = cx + d
      var a = ri(2, 6), c = ri(a + 1, 9), b = -ri(1, 9), d = ri(1, 9); var eq = { L: [T.x(a), T.c(b)], R: [T.x(c), T.c(d)], v: v };
      if (!Q.nice(X.solveVal(eq), 9, 60)) return null; var V = vH(v), S = solStepsFor(eq);
      var ch = ['Get the variable terms on one side: subtract ' + a + V + ' from <b>both</b> sides (or subtract ' + c + V + ' from both sides).',
        'Subtract ' + c + V + ' from the right side only.',
        'Add ' + (-b) + ' to the left side and subtract ' + (-b) + ' from the right side.',
        'Divide ' + c + V + ' by ' + c + ' and leave the other terms alone.'];
      return mc(m(eqH(eq, V)), ch, 0, [st('Whatever you do to one side, you must do to the <b>whole</b> other side. A good first step collects the variable terms on one side.', '')].concat(S.steps), 'Which first step is correct?', { check: S.check, hint: 'An operation is only allowed if it is done to both whole sides.' }); },
    function (v) { // first step: a(bx + c) = d
      var a = -ri(2, 6), b = ri(2, 5), c = ri(1, 9), x0 = rnz(-6, 6); var eq = { L: [T.g(a, b, c)], R: [T.c(a * (b * x0 + c))], v: v }; var V = vH(v), S = solStepsFor(eq);
      var ch = ['Distribute ' + n1(a) + ': multiply <b>both</b> ' + b + V + ' and ' + c + ' by ' + n1(a) + ' (dividing both sides by ' + n1(a) + ' also works).',
        'Subtract ' + c + ' from both sides first.',
        'Multiply ' + n1(a) + ' by ' + b + V + ' only.',
        'Add ' + Math.abs(a) + ' to both sides to get rid of the ' + n1(a) + '.'];
      return mc(m(eqH(eq, V)), ch, 0, [st('The ' + c + ' is stuck inside the brackets with the ' + b + V + ', so it cannot be moved first. Deal with the ' + n1(a) + ' that multiplies the whole bracket.', '')].concat(S.steps), 'Which first step is correct?', { check: S.check, hint: 'What is multiplying the whole bracket?' }); },
    function (v) { // first step: fractions with an integer term
      var a = rpos(5, 6), c = rpos(5, 6), r = rfrac(7, 6); if (Q.eq(a, c)) return null; var k = rnz(-5, 5);
      var eq = { L: [T.x(a), T.c(k)], R: [T.x(c), T.c(r)], v: v }; if (!Q.nice(X.solveVal(eq), 12, 60)) return null;
      var ds = [a.d, c.d, r.d], L = ds.reduce(Q.lcm, 1); if (L === a.d + c.d + r.d || L < 4) return null;
      var V = vH(v), S = solStepsFor(eq);
      var ch = ['Multiply <b>every</b> term on both sides by ' + L + ', the LCD of ' + ds.filter(function (d, i) { return ds.indexOf(d) === i; }).join(', ') + '.',
        'Multiply only the fractions by ' + L + ' and leave the ' + n1(k) + ' as it is.',
        'Add the denominators: multiply every term by ' + (a.d + c.d + r.d) + '.',
        'Multiply only the left side by ' + L + '.'];
      return mc(m(eqH(eq, V)), ch, 0, [st('To clear fractions, multiply <b>every</b> term (including whole numbers) on both sides by the lowest common denominator.', '')].concat(S.steps), 'Which first step clears the fractions correctly?', { check: S.check, hint: 'Find the LCD of all the denominators.' }); },
    function (v) { // first step: x/a − b = c
      var a = ri(2, 9), b = ri(2, 12), x0 = a * rnz(-6, 6); var eq = { L: [T.x(F(1, a), 'over'), T.c(-b)], R: [T.c(x0 / a - b)], v: v }; var V = vH(v), S = solStepsFor(eq);
      var ch = ['Add ' + b + ' to both sides (or multiply every term by ' + a + ').',
        'Subtract ' + b + ' from both sides.',
        'Multiply only ' + frH(V, a) + ' by ' + a + '.',
        'Add ' + b + ' to the left side only.'];
      return mc(m(eqH(eq, V)), ch, 0, [st('Undo the subtraction by adding ' + b + ' to both sides (or clear the fraction by multiplying every term by ' + a + ').', '')].concat(S.steps), 'Which first step is correct?', { check: S.check, hint: 'What is being done to ' + V + ' last? Undo that first.' }); },
    function (v) { // error: distribution sign (like Arlene)
      var a = ri(2, 6), b = ri(2, 6), c = ri(1, 9), d = rnz(-30, 30); var eq = { L: [T.g(-a, b, -c)], R: [T.c(d)], v: v };
      var ans = X.solveVal(eq); if (!Q.nice(ans, 9, 60)) return null;
      var wrongR = d + a * c, wx = F(wrongR, -a * b); if (Q.eq(wx, ans)) return null; var V = vH(v);
      var lines = [eqH({ L: [T.x(-a * b), T.c(-a * c)], R: [T.c(d)], v: v }, V), eqH({ L: [T.x(-a * b)], R: [T.c(wrongR)], v: v }, V), V + ' = ' + numH(wx)];
      var p = m(eqH(eq, V)) + '<div class="work">' + lines.map(function (l, i) { return '<div>Line ' + (i + 1) + ': ' + m(l) + '</div>'; }).join('') + '</div>';
      var S = solStepsFor(eq);
      var ch = ['Line 1: ' + M + a + ' \u00d7 (' + M + c + ') should be +' + (a * c) + ', not ' + M + (a * c) + '.', 'Line 2: ' + (a * c) + ' should have been subtracted from both sides.', 'Line 3: should divide by ' + (a * b) + ', not ' + M + (a * b) + '.', 'There is no error.'];
      return mc(p, ch, 0, [st('The error is in <b>line 1</b>: a negative times a negative is positive, so ' + M + a + ' \u00d7 (' + M + c + ') = +' + (a * c) + '. Correct solution:', '')].concat(S.steps), 'A student solved this equation. Find the first error.', { check: S.check, hint: 'Check each sign when you distribute a negative.' }); },
    function (v) { // error: sign when moving a constant
      var a = ri(3, 9), c = ri(1, a - 1), b = rnz(-12, 12), d = rnz(-12, 12); if (b === 0) return null; var eq = { L: [T.x(a), T.c(b)], R: [T.x(c), T.c(d)], v: v };
      var ans = X.solveVal(eq); if (!Q.nice(ans, 9, 60)) return null; var V = vH(v); var wrong = d + b, wx = F(wrong, a - c); if (Q.eq(wx, ans)) return null;
      var lines = [eqH({ L: [T.x(a - c), T.c(b)], R: [T.c(d)], v: v }, V), eqH({ L: [T.x(a - c)], R: [T.c(wrong)], v: v }, V), V + ' = ' + numH(wx)];
      var p = m(eqH(eq, V)) + '<div class="work">' + lines.map(function (l, i) { return '<div>Line ' + (i + 1) + ': ' + m(l) + '</div>'; }).join('') + '</div>';
      var S = solStepsFor(eq);
      var ch = ['Line 2: to move ' + numH(b) + ' you must ' + (b > 0 ? 'subtract ' + b : 'add ' + (-b)) + ' on both sides, so the right side should be ' + numH(d - b) + '.', 'Line 1: should have added ' + c + V + ' to both sides.', 'Line 3: should multiply by ' + (a - c) + ' instead of dividing.', 'There is no error.'];
      return mc(p, ch, 0, [st('The error is in <b>line 2</b>: the constant was moved without changing the operation. Correct solution:', '')].concat(S.steps), 'A student solved this equation. Find the first error.', { check: S.check, hint: 'When a term moves across the = sign, the operation is undone on both sides.' }); },
    function (v) { // error: forgot to multiply every term by the denominator
      var p = ri(2, 6), b = rnz(-9, 9), c = rnz(-9, 9); var eq = { L: [T.x(F(1, p), 'over'), T.c(b)], R: [T.c(c)], v: v }; var V = vH(v);
      var ans = X.solveVal(eq), wx = F(c * p - b); if (Q.eq(wx, ans)) return null;
      var lines = [eqH({ L: [T.x(1), T.c(b)], R: [T.c(c * p)], v: v }, V), V + ' = ' + numH(wx)];
      var pr = m(eqH(eq, V)) + '<div class="work">' + lines.map(function (l, i) { return '<div>Line ' + (i + 1) + ': ' + m(l) + '</div>'; }).join('') + '</div><div class="muted">(The student multiplied by ' + p + ' in line 1.)</div>';
      var S = solStepsFor(eq);
      var ch = ['Line 1: every term must be multiplied by ' + p + ', so ' + numH(b) + ' should become ' + numH(b * p) + '.', 'Line 1: should have multiplied by ' + (p * 2) + '.', 'Line 2: should have added ' + Math.abs(b) + ' instead.', 'There is no error.'];
      return mc(pr, ch, 0, [st('The error is in <b>line 1</b>: when you multiply to clear a fraction, every term on both sides gets multiplied. Correct solution:', '')].concat(S.steps), 'A student solved this equation. Find the first error.', { check: S.check, hint: 'Was every term multiplied?' }); },
    function (v) { // error: Arlene with LCD
      var p = ri(2, 5), q = pick([2, 3, 4]), a = ri(2, 5), b = ri(1, 6), r = rfrac(5, 5); if (Q.gcd(p, q) !== 1 || r.d === q) return null;
      var eq = { L: [T.g(F(-p, q), a, -b)], R: [T.c(r)], v: v }; var V = vH(v); var L = Q.lcm(q, r.d); var k = -p * L / q, rr = Q.mul(r, L);
      if (!Q.isInt(rr)) return null; var ans = X.solveVal(eq); if (!Q.nice(ans, 60, 99)) return null;
      var wrongC = k * b; // should be -k*b (positive)
      var wR = rr.n - wrongC, wx = F(wR, k * a); if (Q.eq(wx, ans)) return null;
      var lines = [eqH({ L: [T.g(k, a, -b)], R: [T.c(rr)], v: v }, V), eqH({ L: [T.x(k * a), T.c(wrongC)], R: [T.c(rr)], v: v }, V), eqH({ L: [T.x(k * a)], R: [T.c(wR)], v: v }, V), V + ' = ' + numH(wx)];
      var pr = m(eqH(eq, V)) + '<div class="work">' + lines.map(function (l, i) { return '<div>Line ' + (i + 1) + ': ' + m(l) + '</div>'; }).join('') + '</div><div class="muted">(Line 1: both sides multiplied by ' + L + '.)</div>';
      var S = solStepsFor(eq);
      var ch = ['Line 2: ' + n1(k) + ' \u00d7 (' + M + b + ') should be +' + (-k * b) + ', not ' + n1(wrongC) + '.', 'Line 1: should have multiplied by ' + (q * r.d + 1) + '.', 'Line 3: ' + n1(wrongC) + ' should have been subtracted from both sides.', 'There is no error.'];
      return mc(pr, ch, 0, [st('Line 1 is fine. The error is in <b>line 2</b>: a negative times a negative is positive. Correct solution:', '')].concat(S.steps), 'A student solved this equation. Find the first error.', { check: S.check, hint: 'Check the signs when distributing.' }); }
  ];

  // ================= T7: word problems =================
  function money(x) { x = Math.round(x * 100) / 100; return '$' + (x % 1 ? x.toFixed(2) : String(x)); }
  function dstr(x) { return Q.decStr(F(x)); }
  var NAMES = [['Maya', 'Jordan'], ['Ava', 'Liam'], ['Noah', 'Priya'], ['Emma', 'Ethan'], ['Sofia', 'Owen']];
  var MULW = { 2: 'Twice', 3: 'Three times', 4: 'Four times', 5: 'Five times', 6: 'Six times' };
  var T7 = [
    function () { // two pay plans equal
      var nm = pick(NAMES), dR = pick([0.25, 0.5, 0.75]), T0 = ri(2, 4), dF = ri(1, 4) * 5, N = T0 * dF / dR; if (N % 1 || N > 150) return null;
      var F2 = pick([35, 40, 45, 50]), F1 = F2 + dF, R1 = pick([1.5, 1.75, 2, 2.25]), R2 = R1 + dR;
      var eq = { L: [T.c(F1 * T0), T.x(R1)], R: [T.c(F2 * T0), T.x(R2)], v: 'N' };
      var pr = 'Tour guides are paid with the formula <b>P = F \u00d7 T + R \u00d7 N</b>: F = fee per tour, T = number of tours, R = amount per person, N = number of people.<br>' + nm[0] + ' earns ' + money(F1) + ' per tour plus ' + money(R1) + ' per person. ' + nm[1] + ' earns ' + money(F2) + ' per tour plus ' + money(R2) + ' per person. Each leads ' + T0 + ' tours. How many people (total) must they each have for their pay to be equal?';
      return eqQ(eq, { dec: true, prompt: pr, instr: 'Write an equation and solve.', unit: 'people', short: nm[0] + ' vs ' + nm[1] + ' pay (' + money(F1) + '+' + money(R1) + '/person vs ' + money(F2) + '+' + money(R2) + '/person, ' + T0 + ' tours)',
        pre: [st('Let N = number of people. Write each person\u2019s pay and set them equal.', m(F1 + '(' + T0 + ') + ' + dstr(R1) + '<i>N</i> = ' + F2 + '(' + T0 + ') + ' + dstr(R2) + '<i>N</i>'))], hint: 'Set ' + nm[0] + '\u2019s pay equal to ' + nm[1] + '\u2019s pay.' }); },
    function () { // phone / gym plans equal
      var kind = pick([['phone plan', 'month', 'GB of data', 'GB'], ['gym', 'month', 'class', 'classes'], ['streaming bundle', 'month', 'movie rental', 'rentals']]);
      var dR = pick([0.5, 1, 1.5, 2, 2.5]), dF = ri(2, 12) * 1.5, N = dF / dR; if (N % 1 || N < 2 || N > 40) return null;
      var F2 = ri(10, 30), F1 = F2 + dF, R1 = pick([1, 1.5, 2, 2.5, 3]), R2 = R1 + dR;
      var eq = { L: [T.c(F1), T.x(R1)], R: [T.c(F2), T.x(R2)], v: 'n' };
      var pr = 'A ' + kind[0] + ' has two options. Plan A costs ' + money(F1) + ' per ' + kind[1] + ' plus ' + money(R1) + ' per ' + kind[2] + '. Plan B costs ' + money(F2) + ' per ' + kind[1] + ' plus ' + money(R2) + ' per ' + kind[2] + '. For how many ' + kind[3] + ' do the plans cost the same?';
      return eqQ(eq, { dec: true, prompt: pr, instr: 'Write an equation and solve.', unit: kind[3], short: 'Plans equal: ' + money(F1) + '+' + money(R1) + 'n vs ' + money(F2) + '+' + money(R2) + 'n',
        pre: [st('Let <i>n</i> = number of ' + kind[3] + '. Cost of Plan A = cost of Plan B.', '')], hint: 'Plan A cost = Plan B cost.' }); },
    function () { // rental with free km
      var B = pick([40, 45, 50, 60, 75]), K = pick([100, 150, 200]), r = pick([0.25, 0.3, 0.4, 0.45, 0.48, 0.5]), e = ri(2, 40) * 5, C = Q.add(F(B), Q.mul(F(r), F(e)));
      var veh = pick(['an RV', 'a moving truck', 'a camper van']);
      var eq = { L: [T.c(C)], R: [T.c(B), T.g(r, 1, -K)], v: 'k' };
      var pr = 'Renting ' + veh + ' costs ' + money(B) + ' per day, which includes the first ' + K + ' km. Each extra kilometre costs ' + money(r) + '. A one-day rental cost ' + money(Q.val(C)) + '. How many kilometres were driven in total?';
      return eqQ(eq, { dec: true, prompt: pr, instr: 'Write an equation and solve.', unit: 'km', short: 'Rental ' + money(B) + '/day incl. ' + K + ' km, ' + money(r) + '/extra km, bill ' + money(Q.val(C)),
        pre: [st('Let <i>k</i> = total km. Only the km over ' + K + ' cost extra, so the extra km are (<i>k</i> ' + M + ' ' + K + '). That is how the equation handles the free ' + K + ' km.', m('Cost = ' + B + ' + ' + dstr(r) + '(<i>k</i> ' + M + ' ' + K + ')'))], hint: 'Extra km = k \u2212 ' + K + '.' }); },
    function () { // yellow light
      var b = pick([2, 3]), mm = pick([10, 15, 20]), s0 = pick([30, 40, 50]), j = ri(1, 5), s = s0 + mm * j, t = b + j;
      var eq = { L: [T.c(t)], R: [T.c(b), T.g(F(1, mm), 1, -s0, 'over')], v: 's' };
      var pr = 'A city sets yellow-light times with this rule: ' + b + ' s, plus ' + frH(1, mm) + ' s for every km/h that the speed limit is over ' + s0 + ' km/h. A yellow light lasts ' + t + ' s. What is the speed limit on that road?';
      return eqQ(eq, { prompt: pr, instr: 'Write an equation and solve.', unit: 'km/h', short: 'Yellow light ' + b + ' s + 1/' + mm + ' s per km/h over ' + s0 + '; light is ' + t + ' s',
        pre: [st('Let <i>s</i> = speed limit. The amount over ' + s0 + ' is (<i>s</i> ' + M + ' ' + s0 + ').', m('time = ' + b + ' + ' + frH('<i>s</i> ' + M + ' ' + s0, mm)))], hint: 'time = ' + b + ' + (s \u2212 ' + s0 + ')/' + mm }); },
    function () { // consecutive numbers
      var kind = pick([['even', 2], ['odd', 2], ['whole', 1]]), n = pick([3, 4]), x0;
      do { x0 = ri(5, 60); } while ((kind[0] === 'even' && x0 % 2) || (kind[0] === 'odd' && x0 % 2 === 0));
      var S = 0, nums = [], L = [T.x(1)]; for (var i = 0; i < n; i++) { nums.push(x0 + i * kind[1]); S += x0 + i * kind[1]; if (i) L.push(T.g(1, 1, i * kind[1])); }
      var which = pick(['smallest', 'largest']), ans = which === 'smallest' ? nums[0] : nums[n - 1];
      var eq = { L: L, R: [T.c(S)], v: 'x' };
      var pr = 'The sum of ' + (n === 3 ? 'three' : 'four') + ' consecutive ' + kind[0] + ' numbers is ' + S + '. What is the ' + which + ' number?';
      return eqQ(eq, { prompt: pr, instr: 'Write an equation and solve.', ans: F(ans), short: 'Sum of ' + n + ' consecutive ' + kind[0] + ' numbers is ' + S + ' (' + which + '?)',
        pre: [st('Let <i>x</i> = the smallest number. ' + (kind[1] === 2 ? 'Consecutive ' + kind[0] + ' numbers go up by 2.' : 'Consecutive numbers go up by 1.'), '')],
        post: [st('The numbers are ' + nums.join(', ') + '. The ' + which + ' is <b>' + ans + '</b>.', '')], hint: 'Let x be the smallest; the next is x + ' + kind[1] + '.' }); },
    function () { // number puzzle
      var a = ri(2, 6), c = ri(1, 5), x0 = rnz(-10, 15); if (a === c) return null; var b = ri(1, 15), d; d = a * x0 - b - c * x0; if (d === 0) return null;
      var lhs = MULW[a] + ' a number, decreased by ' + b, rhs = (c === 1 ? 'the number' : (MULW[c] || c + ' times').toLowerCase() + ' the number') + (d > 0 ? ' increased by ' + d : ' decreased by ' + (-d));
      var eq = { L: [T.x(a), T.c(-b)], R: [T.x(c), T.c(d)], v: 'n' };
      return eqQ(eq, { prompt: lhs + ', equals ' + rhs + '. What is the number?', instr: 'Write an equation and solve.', short: lhs + ' = ' + rhs,
        pre: [st('Let <i>n</i> = the number. Translate the words into an equation.', '')], hint: '\u201cDecreased by\u201d means subtract; \u201cincreased by\u201d means add.' }); }
  ];

  // ================= T8: geometry / perimeter =================
  function sideTxt(a, b, v) { return (a === 1 ? '' : a) + v + (b ? (b > 0 ? ' + ' + b : ' \u2212 ' + (-b)) : ''); }
  function svgRT(r1, r2, t1, t3) {
    return '<svg viewBox="0 0 360 160" class="geo"><rect x="62" y="34" width="110" height="80" fill="#e8f1fa" stroke="#175d91" stroke-width="2"/>' +
      '<text x="117" y="26" text-anchor="middle">' + r1 + '</text><text x="56" y="79" text-anchor="end">' + r2 + '</text>' +
      '<polygon points="232,124 275,28 318,124" fill="#eef8f1" stroke="#14643d" stroke-width="2"/>' +
      '<text x="249" y="74" text-anchor="end">' + t1 + '</text><text x="301" y="74">' + t1 + '</text><text x="275" y="146" text-anchor="middle">' + t3 + '</text></svg>';
  }
  function svgFrame(W, H) {
    return '<svg viewBox="0 0 340 190" class="geo"><rect x="70" y="10" width="200" height="160" fill="#d9c7a8" stroke="#6b4f2a" stroke-width="2"/><rect x="95" y="35" width="150" height="110" fill="#e8f1fa" stroke="#175d91" stroke-width="2"/>' +
      '<text x="170" y="95" text-anchor="middle">' + W + ' cm \u00d7 ' + H + ' cm</text><text x="82.5" y="95" text-anchor="middle" font-style="italic">x</text><text x="170" y="28" text-anchor="middle" font-style="italic">x</text><text x="257.5" y="95" text-anchor="middle" font-style="italic">x</text><text x="170" y="163" text-anchor="middle" font-style="italic">x</text></svg>';
  }
  var T8 = [
    function () { // rectangle & triangle same perimeter
      var x0 = ri(2, 8), a1 = ri(1, 3), b1 = ri(1, 6), a2 = ri(1, 2), b2 = ri(1, 6), p = ri(1, 2), q = ri(1, 6), r = ri(1, 3);
      if (2 * (a1 + a2) === 2 * p + r) return null; var s = 2 * (a1 + a2) * x0 + 2 * (b1 + b2) - (2 * p + r) * x0 - 2 * q; if (s < 1 || s > 20 || 2 * (p * x0 + q) <= r * x0 + s) return null;
      var eq = { L: [T.g(2, a1, b1), T.g(2, a2, b2)], R: [T.g(1, p, q), T.g(1, p, q), T.g(1, r, s)], v: 'x' };
      var ask = pick(['x', 'tri']), sides = [a1 * x0 + b1, a2 * x0 + b2, p * x0 + q, r * x0 + s];
      var pr = 'A rectangle has sides ' + sideTxt(a1, b1, 'x') + ' and ' + sideTxt(a2, b2, 'x') + '. An isosceles triangle has sides ' + sideTxt(p, q, 'x') + ', ' + sideTxt(p, q, 'x') + ' and ' + sideTxt(r, s, 'x') + '. The two shapes have the same perimeter. ' + (ask === 'x' ? 'What is <i>x</i>?' : 'How long is the triangle\u2019s side ' + sideTxt(r, s, 'x') + '?');
      return eqQ(eq, { prompt: pr, instr: 'Write an equation and solve.', ans: ask === 'x' ? F(x0) : F(sides[3]), svg: svgRT(sideTxt(a1, b1, 'x'), sideTxt(a2, b2, 'x'), sideTxt(p, q, 'x'), sideTxt(r, s, 'x')), unit: ask === 'x' ? '' : 'units',
        short: 'Rectangle ' + sideTxt(a1, b1, 'x') + ' by ' + sideTxt(a2, b2, 'x') + ', triangle ' + sideTxt(p, q, 'x') + ', ' + sideTxt(p, q, 'x') + ', ' + sideTxt(r, s, 'x') + ' (' + (ask === 'x' ? 'x' : 'side ' + sideTxt(r, s, 'x')) + '?)',
        pre: [st('Rectangle perimeter = 2(length) + 2(width). Triangle perimeter = sum of its 3 sides. Set them equal.', '')],
        post: [st('Rectangle sides: ' + sides[0] + ' and ' + sides[1] + ' (perimeter ' + 2 * (sides[0] + sides[1]) + '). Triangle sides: ' + sides[2] + ', ' + sides[2] + ', ' + sides[3] + ' (perimeter ' + (2 * sides[2] + sides[3]) + '). ' + (ask === 'x' ? '' : 'The side is <b>' + sides[3] + '</b>.'), '')], hint: '2(' + sideTxt(a1, b1, 'x') + ') + 2(' + sideTxt(a2, b2, 'x') + ') = triangle\u2019s three sides added' }); },
    function () { // frame width
      var W = pick([20, 25, 30, 35, 40]), H = W + pick([5, 10, 15, 20]), w = ri(2, 12) / (Math.random() < 0.3 ? 2 : 1), P = 2 * (W + 2 * w) + 2 * (H + 2 * w);
      var eq = { L: [T.g(2, 2, W), T.g(2, 2, H)], R: [T.c(P)], v: 'x' };
      var pr = 'A picture is ' + W + ' cm by ' + H + ' cm. It has a frame of the same width all the way around. The outside perimeter of the frame is ' + P + ' cm. How wide is the frame?';
      return eqQ(eq, { dec: true, prompt: pr, instr: 'Write an equation and solve.', unit: 'cm', svg: svgFrame(W, H), short: 'Frame: picture ' + W + ' by ' + H + ' cm, outside perimeter ' + P + ' cm',
        pre: [st('Let <i>x</i> = frame width. The frame adds <i>x</i> on <b>both</b> ends, so the outside is (' + W + ' + 2<i>x</i>) by (' + H + ' + 2<i>x</i>).', '')],
        post: [st('Outside size: ' + (W + 2 * w) + ' cm by ' + (H + 2 * w) + ' cm. Check: 2(' + (W + 2 * w) + ') + 2(' + (H + 2 * w) + ') = ' + P + ' \u2714', '')], hint: 'Outside length = ' + W + ' + 2x' }); },
    function () { // length is k more than m times width
      var mm = ri(1, 4), k = ri(1, 9), w = ri(2, 15), L = mm * w + k, P = 2 * w + 2 * L;
      var eq = { L: [T.x(2), T.g(2, mm, k)], R: [T.c(P)], v: 'w' }; var ask = pick(['w', 'L']);
      var pr = 'The length of a rectangle is ' + k + ' cm more than ' + (mm === 1 ? 'its width' : (MULW[mm] || mm + ' times').toLowerCase() + ' its width') + '. The perimeter is ' + P + ' cm. What is the ' + (ask === 'w' ? 'width' : 'length') + '?';
      return eqQ(eq, { prompt: pr, instr: 'Write an equation and solve.', unit: 'cm', ans: F(ask === 'w' ? w : L), short: 'Length ' + k + ' more than ' + mm + '\u00d7 width, P = ' + P + ' (' + (ask === 'w' ? 'width' : 'length') + '?)',
        pre: [st('Let <i>w</i> = width. Then length = ' + (mm === 1 ? '' : mm) + '<i>w</i> + ' + k + '. Perimeter = 2(width) + 2(length).', '')],
        post: [st('Width = ' + w + ' cm, length = ' + L + ' cm.' + (ask === 'L' ? ' The length is <b>' + L + ' cm</b>.' : ''), '')], hint: '2w + 2(' + (mm === 1 ? '' : mm) + 'w + ' + k + ') = ' + P }); },
    function () { // isosceles triangle with given perimeter
      var a = ri(1, 3), b = ri(-3, 6), c = ri(1, 3), d = ri(-3, 8), x0 = ri(3, 12); if (a * x0 + b < 4 || c * x0 + d < 3 || 2 * (a * x0 + b) <= c * x0 + d) return null; var P = 2 * (a * x0 + b) + c * x0 + d;
      var eq = { L: [T.g(1, a, b), T.g(1, a, b), T.g(1, c, d)], R: [T.c(P)], v: 'x' };
      var pr = 'An isosceles triangle has two equal sides of ' + sideTxt(a, b, 'x') + ' and a base of ' + sideTxt(c, d, 'x') + '. Its perimeter is ' + P + ' cm. What is <i>x</i>?';
      return eqQ(eq, { prompt: pr, instr: 'Write an equation and solve.', short: 'Isosceles triangle sides ' + sideTxt(a, b, 'x') + ', base ' + sideTxt(c, d, 'x') + ', P = ' + P,
        pre: [st('Perimeter = add all three sides (the equal side counts twice).', '')], post: [st('Sides: ' + (a * x0 + b) + ', ' + (a * x0 + b) + ', ' + (c * x0 + d) + ' cm.', '')], hint: 'Add the three sides and set equal to ' + P + '.' }); }
  ];

  // ================= Levels =================
  var VA = ['x', 'n', 'k'], VB = ['y', 'm', 'w', 'p', 't'];
  var MODS = [
    { id: 'w1', name: 'Warm-up 1: Integers', tip: 'Order of operations with negatives, no fractions.', tpl: W1, n: 20, warm: true },
    { id: 'w2', name: 'Warm-up 2: Fractions', tip: 'Add, subtract, multiply and divide fractions. Answers in lowest terms.', tpl: W2, n: 20, warm: true },
    { id: 'w3', name: 'Warm-up 3: First equations', tip: 'Solve for the variable. Integers only.', tpl: W3, n: 20, warm: true },
    { id: 't1', name: 'Two-step equations', tip: 'Undo + or \u2212 first, then \u00d7 or \u00f7.', tpl: T1, n: 10 },
    { id: 't2', name: 'Distributive property', tip: 'Multiply the number outside the brackets by every term inside.', tpl: T2, n: 10 },
    { id: 't3', name: 'Variables on both sides', tip: 'Collect variable terms on one side, numbers on the other.', tpl: T3, n: 10 },
    { id: 't4', name: 'Equations with fractions', tip: 'Multiply every term by the LCD to clear the fractions.', tpl: T4, n: 12 },
    { id: 't5', name: 'Equations with decimals', tip: 'Solve with decimals (or multiply by 10 or 100 first).', tpl: T5, n: 10 },
    { id: 't6', name: 'First step & find the error', tip: 'Pick the correct first step. Spot the mistake in a solution.', tpl: T6, n: 10 },
    { id: 't7', name: 'Word problems', tip: 'Let a letter stand for the unknown, write the equation, solve.', tpl: T7, n: 10 },
    { id: 't8', name: 'Geometry & perimeter', tip: 'Perimeter = add all the sides. Set equal and solve.', tpl: T8, n: 10 }
  ];
  function modById(id) { for (var i = 0; i < MODS.length; i++) if (MODS[i].id === id) return MODS[i]; return null; }
  function one(mod, lv, k) {
    var vs = mod.warm ? VA.concat(VB) : (lv === 'B' ? VB : VA);
    return retry(function () { var q = mod.tpl[k % mod.tpl.length](pick(vs), lv || 'A'); if (q) { q.mod = mod.id; q.modName = mod.name; } return q; });
  }
  function session(mod, lv, n) {
    n = n || mod.n;
    var order = []; while (order.length < n) order = order.concat(shuffle(mod.tpl.map(function (t, i) { return i; })));
    // level A and B start from a different template order so they feel different
    var out = [], seen = {};
    for (var i = 0; i < n; i++) {
      var q, tries = 0; do { q = one(mod, lv, order[i]); tries++; } while (seen[q.prompt] && tries < 20);
      seen[q.prompt] = 1; out.push(q);
    }
    return out;
  }
  var TEST_MIX = [['t1', 3], ['t2', 3], ['t3', 3], ['t4', 4], ['t5', 2], ['t6', 2], ['t7', 2], ['t8', 1]];
  function unitTest() {
    var out = [];
    TEST_MIX.forEach(function (p) { var md = modById(p[0]), qs = session(md, Math.random() < 0.5 ? 'A' : 'B', p[1]); out = out.concat(qs); });
    return out;
  }
  function levels() {
    var L = [];
    MODS.forEach(function (md) {
      if (md.warm) L.push({ id: md.id, mod: md.id, name: md.name, n: md.n });
      else { L.push({ id: md.id + 'A', mod: md.id, lv: 'A', name: md.name + ' \u2014 Level A', n: md.n }); L.push({ id: md.id + 'B', mod: md.id, lv: 'B', name: md.name + ' \u2014 Level B', n: md.n }); }
    });
    L.push({ id: 'ut', mod: 'ut', name: 'Unit Test', n: 20 });
    return L;
  }
  function makeLevel(lvl) { if (lvl.id === 'ut') return unitTest(); return session(modById(lvl.mod), lvl.lv, lvl.n); }
  function reviewBatch(modId, n) {
    var mods = modId === 'all' ? MODS : [modById(modId)], out = [];
    for (var i = 0; i < n; i++) { var md = mods[i % mods.length]; out.push(one(md, Math.random() < 0.5 ? 'A' : 'B', ri(0, md.tpl.length - 1))); }
    return shuffle(out);
  }
  X.MODS = MODS; X.modById = modById; X.levels = levels; X.makeLevel = makeLevel; X.session = session; X.one = one; X.reviewBatch = reviewBatch; X.unitTest = unitTest;
})(typeof window !== 'undefined' ? window : globalThis);
