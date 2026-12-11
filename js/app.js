/* Linear Equations — app UI */
(function () {
  'use strict';
  var X = window.LEQ, Q = X.Q, KEY = 'lineq9v1', MAXH = 50, MASTER = 0.9;
  var app = document.getElementById('app');
  var LEVELS = X.levels();
  function lvById(id) { for (var i = 0; i < LEVELS.length; i++) if (LEVELS[i].id === id) return LEVELS[i]; return null; }
  function load() { try { var d = JSON.parse(localStorage.getItem(KEY)); if (d && d.best && d.hist) return d; } catch (e) {} return { best: {}, hist: [] }; }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(DB)); } catch (e) {} }
  var DB = load(), S = null, timer = null, revMod = 'all';
  var esc = X.esc;

  function mmss(sec) { sec = Math.max(0, Math.round(sec)); var m = Math.floor(sec / 60), s = sec % 60; return m + ':' + (s < 10 ? '0' : '') + s; }
  function fmtDate(ts) { try { return new Date(ts).toLocaleString('en-CA', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch (e) { return new Date(ts).toString(); } }
  function bestH(id) {
    var b = DB.best[id];
    if (!b) return '<span class="best">Not tried yet</span>';
    return '<span class="best">Best ' + b.s + '/' + b.t + (b.s / b.t >= MASTER ? ' <span class="tick">\u2713</span>' : '') + '</span>';
  }
  function stopTimer() { if (timer) { clearInterval(timer); timer = null; } }
  function top() { window.scrollTo(0, 0); }

  // ---------------- Home ----------------
  function home() {
    if (chalkOpen) closeChalk();
    stopTimer(); S = null; top();
    var h = '<header><h1>Unit 6: Algebra</h1><p>BC Grade 9 \u00b7 Solving Equations</p></header>';
    h += '<div class="big-btns"><button class="fast-btn" data-act="review">\u26a1 Fast Review</button><button data-act="history">\ud83d\udd58 History</button></div>';
    h += '<section><h2>Warm-ups</h2><div class="muted small">20 questions each. Start here.</div>';
    X.MODS.forEach(function (md) {
      if (!md.warm) return;
      h += '<button class="module" data-lv="' + md.id + '"><span><span class="nm">' + md.name + '</span><br><span class="muted small">' + md.tip + '</span></span>' + bestH(md.id) + '</button>';
    });
    h += '</section><section><h2>Topics</h2><div class="muted small">Level A and Level B are the same difficulty with different questions. \u2713 = 90% or better.</div>';
    var n = 0;
    X.MODS.forEach(function (md) {
      if (md.warm) return; n++;
      h += '<div class="topic"><h3>' + n + '. ' + md.name + '</h3><div class="muted small">' + md.tip + '</div><div class="lvl-btns">' +
        '<button data-lv="' + md.id + 'A"><b>Level A</b>' + bestH(md.id + 'A') + '</button>' +
        '<button data-lv="' + md.id + 'B"><b>Level B</b>' + bestH(md.id + 'B') + '</button></div></div>';
    });
    h += '</section><section><h2>Unit Test</h2><button class="module primary" data-lv="ut"><span><span class="nm">Unit 6 Algebra Unit Test</span><br><span class="small">20 mixed questions \u00b7 timed \u00b7 no hints</span></span>' + bestH('ut').replace('class="best"', 'class="best" style="color:#fff"') + '</button></section>';
    h += '<section><h2>How to answer</h2><p class="muted">Type with the number pad. Tap <b>\u00b1</b> to make it negative and <b>/</b> for a fraction, like 3/4. Give fractions in lowest terms (you get a reminder if you forget). Decimals like 0.75 are fine when they are exact.</p>' +
      '<p class="muted">Works with no cell service: open in Safari, tap Share, then <b>Add to Home Screen</b>, and open it once while online.</p>' +
      '<button class="warn" data-act="reset">Reset all progress</button></section>';
    app.innerHTML = h;
  }

  // ---------------- Quiz ----------------
  function start(id) {
    var lv = lvById(id); if (!lv) return home();
    S = { typed: '', lv: lv, qs: X.makeLevel(lv), i: 0, score: 0, wrong: [], hints: 0, start: Date.now(), answered: 0, test: id === 'ut', hintThis: false, done: false };
    stopTimer();
    timer = setInterval(function () { var c = document.getElementById('clock'); if (c && S) c.textContent = mmss((Date.now() - S.start) / 1000); var cc = document.getElementById('chalkClock'); if (cc && S) cc.textContent = mmss((Date.now() - S.start) / 1000); }, 1000);
    renderQ();
  }
  function isWord(q) { return q.prompt.indexOf('<span class="m">') !== 0; }
  function renderQ() {
    var q = S.qs[S.i], n = S.qs.length; S.hintThis = false; top();
    var h = '<div class="bar"><button data-act="home">\u2302 Home</button><span class="lvname">' + S.lv.name + '</span><button class="chalk-btn" data-act="chalk">\ud83d\udfe9 Chalkboard</button><button data-act="restart">\u21bb Restart</button></div>';
    h += '<progress max="' + n + '" value="' + S.i + '"></progress><div class="stats"><span>Question ' + (S.i + 1) + ' of ' + n + '</span><span>Score ' + S.score + '</span><span>\u23f1 <span id="clock" class="clock">' + mmss((Date.now() - S.start) / 1000) + '</span></span></div>';
    h += '<section><div class="instr">' + q.instr + '</div><div class="prompt' + (isWord(q) ? ' word' : '') + '">' + q.prompt + '</div>' + (q.svg || '');
    if (q.kind === 'num') {
      h += '<div class="ans-row"><input id="ans" type="text" inputmode="decimal" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Your answer" aria-label="Your answer">' +
        '<button class="key" data-act="pm" aria-label="Make negative">\u00b1</button><button class="key" data-act="slash" aria-label="Fraction bar">/</button>' + (q.unit ? '<span class="unit">' + q.unit + '</span>' : '') + '</div>';
      h += '<div class="preview" id="preview"></div>';
      h += '<div class="actions">' + (S.test ? '<span></span>' : '<button data-act="hint" id="hintBtn">\ud83d\udca1 Hint</button>') + '<button class="primary" data-act="check" id="checkBtn">Check</button></div>';
    } else {
      h += '<div class="choices">' + q.choices.map(function (c, i) { return '<button data-act="choice" data-i="' + i + '">' + String.fromCharCode(65 + i) + '. ' + c + '</button>'; }).join('') + '</div>';
      if (!S.test) h += '<div class="actions"><button data-act="hint" id="hintBtn">\ud83d\udca1 Hint</button><span></span></div>';
    }
    h += '<div id="hint"></div><div id="fb"></div></section>';
    app.innerHTML = h;
    var inp = document.getElementById('ans');
    if (inp) {
      if (S.typed) inp.value = S.typed;
      inp.addEventListener('input', function () { S.typed = inp.value; preview(); });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(); } });
      try { inp.focus({ preventScroll: true }); } catch (e) {}
    }
  }
  function preview() {
    var inp = document.getElementById('ans'), p = document.getElementById('preview'); if (!inp || !p) return;
    var v = inp.value.trim();
    p.innerHTML = v ? '<span class="muted">Your answer: </span>' + X.typedH(v) : '';
  }
  function note(msg) { document.getElementById('fb').innerHTML = '<div class="fb note">' + msg + '</div>'; var c = document.getElementById('chalkFb'); if (c && chalkOpen) c.innerHTML = '<div class="fb note">' + msg + '</div>'; }
  function check() {
    if (!S || S.qs[S.i].doneQ) return;
    var q = S.qs[S.i], inp = document.getElementById('ans');
    if (chalkOpen && document.getElementById('cans')) { inp.value = document.getElementById('cans').value; S.typed = inp.value; }
    var raw = inp.value;
    var g = X.grade(raw, q.ans);
    if (g === 'empty') return note('Type an answer first.');
    if (g === 'format') return note('I can\u2019t read that. Type a number like ' + X.MINUS + '3, 2.5 or 3/4.');
    if (g === 'reduce') return note('<b>Right value!</b> Now reduce it to lowest terms, then tap Check again.');
    if (g === 'exact') return note('<b>Close!</b> Give the exact answer as a fraction (use the / key).');
    finishQ(g === 'ok', X.typedH(raw));
  }
  function choose(i) {
    var q = S.qs[S.i]; if (q.doneQ) return;
    var btns = app.querySelectorAll((chalkOpen ? '#chalk ' : '#app ') + '[data-act=choice]');
    for (var k = 0; k < btns.length; k++) { btns[k].disabled = true; if (k === q.correct) btns[k].className = 'right'; else if (k === i) btns[k].className = 'wrong'; }
    finishQ(i === q.correct, String.fromCharCode(65 + i) + '. ' + q.choices[i]);
  }
  function stepsH(q) {
    var h = '<div class="steps"><div class="muted small"><b>Worked solution</b></div>';
    q.steps.forEach(function (s) { h += '<div class="step">' + (s.why ? '<div class="why">' + s.why + '</div>' : '') + (s.h ? '<div class="m">' + s.h + '</div>' : '') + '</div>'; });
    if (q.check) h += '<div class="chk">' + q.check + '</div>';
    return h + '</div>';
  }
  function shortP(q) { if (q.short) return esc(q.short); return q.prompt.split('<div class="work">')[0]; }
  function finishQ(ok, givenH) {
    var q = S.qs[S.i]; q.doneQ = true; S.answered++;
    if (ok) S.score++; else S.wrong.push({ p: shortP(q), g: givenH, c: q.ansH + (q.unit ? ' ' + q.unit : ''), h: S.hintThis });
    ['ans', 'checkBtn', 'hintBtn'].forEach(function (id) { var e = document.getElementById(id); if (e) e.disabled = true; });
    var k = app.querySelectorAll('.key'); for (var j = 0; j < k.length; j++) k[j].disabled = true;
    var last = S.i === S.qs.length - 1;
    var h = '<div class="fb ' + (ok ? 'ok' : 'no') + '"><div class="head">' + (ok ? '\u2705 Correct!' : '\u274c Not quite.') + '</div>' +
      (ok ? '<div>Answer: ' + q.ansH + (q.unit ? ' ' + q.unit : '') + '</div>' : '<div>You answered: ' + givenH + '</div><div><b>Correct answer: ' + q.ansH + (q.unit ? ' ' + q.unit : '') + '</b></div>') +
      stepsH(q) + '</div><button class="primary" style="width:100%;margin-top:12px" data-act="next" id="nextBtn">' + (last ? 'See results' : 'Next \u2192') + '</button>';
    document.getElementById('fb').innerHTML = h;
    var s = document.querySelector('.stats span:nth-child(2)'); if (s) s.textContent = 'Score ' + S.score;
    if (chalkOpen) closeChalk();
    setTimeout(function () { var fb = document.getElementById('fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 30);
  }
  function hint() {
    var q = S.qs[S.i]; if (q.doneQ || S.test) return;
    if (!S.hintThis) { S.hintThis = true; S.hints++; }
    document.getElementById('hint').innerHTML = '<div class="hintbox">\ud83d\udca1 <b>First step:</b> ' + q.hint + '</div>';
  }
  function record(complete) {
    var secs = Math.round((Date.now() - S.start) / 1000);
    var rec = { ts: Date.now(), id: S.lv.id, name: S.lv.name, s: S.score, t: complete ? S.qs.length : S.answered, of: S.qs.length, secs: secs, hints: S.hints, wrong: S.wrong, complete: complete };
    DB.hist.unshift(rec); if (DB.hist.length > MAXH) DB.hist.length = MAXH;
    if (complete) {
      var b = DB.best[S.lv.id];
      if (!b || S.score / S.qs.length > b.s / b.t || (S.score / S.qs.length === b.s / b.t && secs < b.secs)) DB.best[S.lv.id] = { s: S.score, t: S.qs.length, secs: secs, ts: rec.ts };
    }
    save(); return rec;
  }
  function leave(then) {
    if (S && !S.done && S.answered > 0) record(false);
    then();
  }
  function done() {
    stopTimer(); S.done = true; var rec = record(true), pct = rec.s / rec.t; top();
    var msg = pct >= MASTER ? 'Mastered! \u2713' : pct >= 0.7 ? 'Good work. Try Level ' + (S.lv.lv === 'A' ? 'B' : 'A') + ' or go again for 90%.' : 'Keep practising. Read the worked solutions, then try again.';
    if (!S.lv.lv) msg = pct >= MASTER ? 'Mastered! \u2713' : pct >= 0.7 ? 'Good work. Go again for 90%.' : 'Keep practising. Read the worked solutions, then try again.';
    var h = '<div class="bar"><button data-act="home">\u2302 Home</button><span class="lvname">Results</span></div>';
    h += '<section>' + histDetailH(rec) + '<p class="good"><b>' + msg + '</b></p><p class="muted small">Saved to History.</p>' +
      '<div class="row"><button class="primary grow" data-lv="' + S.lv.id + '">Try again (new questions)</button><button class="grow" data-act="history">History</button></div></section>';
    app.innerHTML = h;
  }

  // ---------------- History ----------------
  function histDetailH(r) {
    var h = '<div class="hd"><div class="muted">Cole \u00b7 Unit 6: Algebra \u00b7 ' + fmtDate(r.ts) + '</div><h2 style="margin:6px 0 2px">' + r.name + '</h2>' +
      '<div><span class="score">' + r.s + '/' + r.t + '</span> &nbsp;' + Math.round(100 * r.s / Math.max(1, r.t)) + '%' + (r.complete ? '' : ' <span class="bad">(stopped after ' + r.t + ' of ' + r.of + ')</span>') + '</div>' +
      '<div>\u23f1 Time: <b>' + mmss(r.secs) + '</b> \u00b7 \ud83d\udca1 Hints used: <b>' + r.hints + '</b></div>';
    if (r.wrong.length) {
      h += '<div style="margin-top:8px"><b>Got wrong (' + r.wrong.length + '):</b></div>';
      r.wrong.forEach(function (w, i) {
        h += '<div class="wq">' + (i + 1) + '. ' + w.p + (w.h ? ' <span class="muted">(hint used)</span>' : '') + '<br><span class="bad">His answer: ' + w.g + '</span> \u00b7 <span class="good">Correct: ' + w.c + '</span></div>';
      });
    } else h += '<div class="good" style="margin-top:8px"><b>No mistakes! \ud83c\udf89</b></div>';
    return h + '</div>';
  }
  function history() {
    stopTimer(); S = null; top();
    var h = '<div class="bar"><button data-act="home">\u2302 Home</button><span class="lvname">History</span></div><section>';
    if (!DB.hist.length) h += '<p class="muted">No sessions yet. Finish a level and it shows up here.</p>';
    else {
      h += '<p class="muted small">Tap a session for a one-screen view to screenshot and send to Dad.</p>';
      DB.hist.forEach(function (r, i) {
        h += '<button class="hist-card" data-act="hd" data-i="' + i + '"><div class="top"><span>' + r.name + '</span><span>' + r.s + '/' + r.t + '</span></div>' +
          '<div class="muted small">' + fmtDate(r.ts) + ' \u00b7 \u23f1 ' + mmss(r.secs) + ' \u00b7 ' + r.wrong.length + ' wrong \u00b7 ' + r.hints + ' hint' + (r.hints === 1 ? '' : 's') + (r.complete ? '' : ' \u00b7 stopped early') + '</div></button>';
      });
    }
    app.innerHTML = h + '</section>';
  }
  function histDetail(i) {
    var r = DB.hist[i]; if (!r) return history(); top();
    app.innerHTML = '<div class="bar"><button data-act="history">\u2190 History</button><span class="lvname"></span><button data-act="home">\u2302 Home</button></div><section>' + histDetailH(r) + '</section>';
  }

  // ---------------- Fast Review ----------------
  function review(newBatch) {
    stopTimer(); S = null; top();
    var opts = '<option value="all">All topics</option>' + X.MODS.map(function (md) { return '<option value="' + md.id + '"' + (revMod === md.id ? ' selected' : '') + '>' + md.name + '</option>'; }).join('');
    var h = '<div class="bar"><button data-act="home">\u2302 Home</button><span class="lvname">\u26a1 Fast Review</span></div>' +
      '<section><p class="muted small" style="margin-top:0">Not a test. Read the question, think, then tap it to see the answer and the worked solution.</p>' +
      '<div class="row"><select id="revMod" class="grow">' + opts + '</select><button data-act="batch">New batch</button></div><div id="revList"></div></section>';
    app.innerHTML = h;
    document.getElementById('revMod').value = revMod;
    document.getElementById('revMod').addEventListener('change', function (e) { revMod = e.target.value; fillReview(); });
    fillReview();
  }
  var revQs = [];
  function fillReview() {
    revQs = X.reviewBatch(revMod, 20);
    var list = document.getElementById('revList');
    list.innerHTML = revQs.map(function (q, i) {
      return '<div class="rev-item" data-act="reveal" data-i="' + i + '"><div class="rev-mod">' + q.modName + '</div><div class="instr">' + q.instr + '</div><div class="prompt' + (isWord(q) ? ' word' : '') + '">' + q.prompt + '</div>' + (q.svg || '') +
        (q.kind === 'mc' ? '<div class="small">' + q.choices.map(function (c, k) { return String.fromCharCode(65 + k) + '. ' + c; }).join('<br>') + '</div>' : '') +
        '<div class="row rev-foot"><span class="rev-a grow">Tap to show answer</span><button class="chalk-btn small-btn" data-act="chalkRev" data-i="' + i + '">\ud83d\udfe9 Chalkboard</button></div></div>';
    }).join('');
  }
  function reveal(el) {
    var q = revQs[+el.getAttribute('data-i')], a = el.querySelector('.rev-a');
    if (!q || a.classList.contains('shown')) return;
    a.className = 'rev-a shown';
    a.innerHTML = '<b class="good">Answer: ' + (q.kind === 'mc' ? String.fromCharCode(65 + q.correct) + '. ' : '') + q.ansH + (q.unit ? ' ' + q.unit : '') + '</b>' + stepsH(q);
  }


  // ---------------- Chalkboard ----------------
  var chalkOpen = false, chalkMode = null, chalkRev = null;
  var CHALK_COLOURS = [['#f6f6f0', 'White'], ['#ffe27a', 'Yellow'], ['#9fd3ff', 'Blue']];
  function chalkHost() { var c = document.getElementById('chalk'); if (!c) { c = document.createElement('div'); c.id = 'chalk'; document.body.appendChild(c); } return c; }
  function toolsH() {
    return '<div class="chalk-tools"><button data-act="chalkBack">\u2190 Back to question</button><span class="grow"></span>' +
      CHALK_COLOURS.map(function (c) { return '<button class="chalk-col' + (c[0] === '#f6f6f0' ? ' on' : '') + '" data-act="chalkCol" data-c="' + c[0] + '" aria-label="' + c[1] + ' chalk" style="--c:' + c[0] + '"></button>'; }).join('') +
      '<button data-act="chalkErase" id="chalkErase">Eraser</button><button data-act="chalkUndo">Undo</button><button data-act="chalkClear">Clear</button></div>';
  }
  function answerH(q) {
    if (q.kind === 'num') {
      return '<div class="ans-row"><input id="cans" type="text" inputmode="decimal" autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" placeholder="Your answer" aria-label="Your answer">' +
        '<button class="key" data-act="cpm" aria-label="Make negative">\u00b1</button><button class="key" data-act="cslash" aria-label="Fraction bar">/</button>' + (q.unit ? '<span class="unit">' + q.unit + '</span>' : '') + '</div>' +
        '<div class="preview" id="cpreview"></div><button class="primary chalk-check" data-act="check" id="ccheckBtn">Check</button>';
    }
    return '<div class="choices chalk-choices">' + q.choices.map(function (c, i) { return '<button data-act="choice" data-i="' + i + '">' + String.fromCharCode(65 + i) + '. ' + c + '</button>'; }).join('') + '</div>';
  }
  function openChalk(mode, rev) {
    var q = mode === 'quiz' ? S.qs[S.i] : rev;
    chalkMode = mode; chalkRev = rev || null; chalkOpen = true;
    var c = chalkHost();
    var h = '<div class="chalk-head"><div class="chalk-bar"><span class="chalk-title">\ud83d\udfe9 Chalkboard</span>' +
      (mode === 'quiz' ? '<span class="muted small">Q' + (S.i + 1) + ' of ' + S.qs.length + '</span><span>\u23f1 <span id="chalkClock" class="clock">' + mmss((Date.now() - S.start) / 1000) + '</span></span>' : '') +
      '</div>' + toolsH() +
      '<div class="chalk-q"><div class="instr">' + q.instr + '</div><div class="prompt' + (isWord(q) ? ' word' : '') + '">' + q.prompt + '</div>' + (q.svg || '') + '</div></div>' +
      '<div class="chalk-board" id="chalkBoard"><canvas id="chalkCanvas"></canvas></div><div class="chalk-bottom">';
    if (mode === 'quiz') h += answerH(q) + '<div id="chalkFb"></div>';
    else h += '<div class="rev-a" id="chalkRevA" data-act="chalkReveal">Tap to show answer</div>';
    c.innerHTML = h + '</div>';
    c.hidden = false; document.body.classList.add('chalk-on');
    if (!q.chalk) q.chalk = [];
    window.LEQChalk.mount(document.getElementById('chalkCanvas'), document.getElementById('chalkBoard'), q.chalk);
    if (mode === 'quiz') {
      var inp = document.getElementById('cans'), main = document.getElementById('ans');
      if (inp) {
        inp.value = main ? main.value : (S.typed || '');
        inp.addEventListener('input', function () { S.typed = inp.value; var m = document.getElementById('ans'); if (m) m.value = inp.value; cpreview(); });
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(); } });
        cpreview();
      }
    }
    if (mode === 'quiz' && q.doneQ) {
      ['cans', 'ccheckBtn'].forEach(function (id) { var e = document.getElementById(id); if (e) e.disabled = true; });
      [].forEach.call(c.querySelectorAll('.key, [data-act=choice]'), function (b) { b.disabled = true; });
      document.getElementById('chalkFb').innerHTML = '<div class="fb note">Already checked. Tap <b>Back to question</b> to see the feedback.</div>';
    }
    c.onclick = chalkClick;
    c.onpointerdown = function (e) { if (e.target.closest && e.target.closest('.key')) e.preventDefault(); };
  }
  function cpreview() {
    var inp = document.getElementById('cans'), p = document.getElementById('cpreview'); if (!inp || !p) return;
    var v = inp.value.trim();
    p.innerHTML = v ? '<span class="muted">Your answer: </span>' + X.typedH(v) : '';
  }
  function closeChalk() {
    var c = document.getElementById('chalk');
    if (chalkMode === 'quiz') { var ci = document.getElementById('cans'), mi = document.getElementById('ans'); if (ci && mi) { mi.value = ci.value; preview(); } }
    if (c) { c.hidden = true; c.innerHTML = ''; }
    document.body.classList.remove('chalk-on');
    chalkOpen = false;
    if (chalkMode === 'quiz' && S && S.qs[S.i].doneQ) { var fb = document.getElementById('fb'); if (fb && fb.scrollIntoView) fb.scrollIntoView({ block: 'start' }); }
  }
  function chalkClick(e) {
    var el = e.target.closest ? e.target.closest('[data-act]') : null; if (!el || el.disabled) return;
    var act = el.getAttribute('data-act'), C = window.LEQChalk, ci = document.getElementById('cans');
    switch (act) {
      case 'chalkBack': closeChalk(); break;
      case 'chalkCol':
        C.setColour(el.getAttribute('data-c'));
        [].forEach.call(document.querySelectorAll('#chalk .chalk-col'), function (b) { b.classList.toggle('on', b === el); });
        document.getElementById('chalkErase').classList.remove('on'); break;
      case 'chalkErase':
        C.setEraser(!C.eraser()); el.classList.toggle('on', C.eraser());
        if (C.eraser()) [].forEach.call(document.querySelectorAll('#chalk .chalk-col'), function (b) { b.classList.remove('on'); });
        else [].forEach.call(document.querySelectorAll('#chalk .chalk-col'), function (b) { b.classList.toggle('on', b.getAttribute('data-c') === C.colour()); });
        break;
      case 'chalkUndo': C.undo(); break;
      case 'chalkClear': C.clear(); break;
      case 'check': check(); break;
      case 'choice': choose(+el.getAttribute('data-i')); break;
      case 'cpm':
        if (ci) { var v = ci.value.trim(); ci.value = /^[-\u2212]/.test(v) ? v.replace(/^[-\u2212]\s*/, '') : '\u2212' + v; S.typed = ci.value; var m1 = document.getElementById('ans'); if (m1) m1.value = ci.value; cpreview(); }
        break;
      case 'cslash':
        if (ci && ci.value.indexOf('/') < 0) {
          var p0 = ci.selectionStart == null ? ci.value.length : ci.selectionStart, p1 = ci.selectionEnd == null ? p0 : ci.selectionEnd;
          ci.value = ci.value.slice(0, p0) + '/' + ci.value.slice(p1);
          try { ci.setSelectionRange(p0 + 1, p0 + 1); } catch (er) {}
          S.typed = ci.value; var m2 = document.getElementById('ans'); if (m2) m2.value = ci.value; cpreview();
        }
        break;
      case 'chalkReveal':
        if (chalkRev) { var a = document.getElementById('chalkRevA'); if (a && a.getAttribute('data-shown') !== '1') { a.setAttribute('data-shown', '1'); a.className = 'rev-a shown'; a.innerHTML = '<b>Answer: ' + (chalkRev.kind === 'mc' ? String.fromCharCode(65 + chalkRev.correct) + '. ' : '') + chalkRev.ansH + (chalkRev.unit ? ' ' + chalkRev.unit : '') + '</b>' + stepsH(chalkRev); } }
        break;
    }
  }

  // ---------------- Events ----------------
  app.addEventListener('pointerdown', function (e) { if (e.target.closest && e.target.closest('.key')) e.preventDefault(); });
  app.addEventListener('click', function (e) {
    var el = e.target.closest ? e.target.closest('[data-act],[data-lv]') : null; if (!el || el.disabled) return;
    var lvid = el.getAttribute('data-lv');
    if (lvid) { leave(function () { start(lvid); }); return; }
    var act = el.getAttribute('data-act'), inp = document.getElementById('ans');
    switch (act) {
      case 'home':
        if (S && !S.done && S.answered > 0 && !confirm('Leave this level? Your work so far is saved in History.')) return;
        leave(home); break;
      case 'restart':
        if (!confirm('Restart this level with new questions?')) return;
        var id = S.lv.id; leave(function () { start(id); }); break;
      case 'history': history(); break;
      case 'hd': histDetail(+el.getAttribute('data-i')); break;
      case 'review': review(); break;
      case 'batch': fillReview(); break;
      case 'reveal': reveal(el); break;
      case 'check': check(); break;
      case 'chalk': if (S && !S.done) openChalk('quiz'); break;
      case 'chalkRev': openChalk('review', revQs[+el.getAttribute('data-i')]); break;
      case 'hint': hint(); break;
      case 'next': S.typed = ''; S.qs[S.i].chalk = null; S.i++; if (S.i >= S.qs.length) done(); else renderQ(); break;
      case 'choice': choose(+el.getAttribute('data-i')); break;
      case 'pm':
        if (inp && !inp.disabled) { var v = inp.value.trim(); inp.value = /^[-\u2212]/.test(v) ? v.replace(/^[-\u2212]\s*/, '') : '\u2212' + v; preview(); }
        break;
      case 'slash':
        if (inp && !inp.disabled && inp.value.indexOf('/') < 0) {
          var p0 = inp.selectionStart == null ? inp.value.length : inp.selectionStart, p1 = inp.selectionEnd == null ? p0 : inp.selectionEnd;
          inp.value = inp.value.slice(0, p0) + '/' + inp.value.slice(p1);
          try { inp.setSelectionRange(p0 + 1, p0 + 1); } catch (er) {}
          preview();
        }
        break;
      case 'reset':
        if (confirm('Erase all best scores and history on this device?')) { DB = { best: {}, hist: [] }; save(); home(); }
        break;
    }
  });

  window.LEQAPP = { state: function () { return S; }, db: function () { return DB; } };
  home();
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('./sw.js').catch(function () {});
})();
