/* Unit 6 Algebra - chalkboard. Strokes are kept in canvas CSS pixels. */
(function (G) {
  'use strict';
  var BG = '#254034';
  var cv = null, ctx = null, wrap = null, strokes = [], cur = null, drawing = false, pid = null;
  var colour = '#f6f6f0', erasing = false, W = 0, H = 0;

  function paint() {
    if (!cv || !H) return;
    var dpr = window.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = BG; ctx.fillRect(0, 0, W, H);
    ctx.lineCap = 'round'; ctx.lineJoin = 'round';
    for (var i = 0; i < strokes.length; i++) drawStroke(strokes[i]);
  }
  function drawStroke(s) {
    var p = s.pts;
    ctx.strokeStyle = s.erase ? BG : s.colour;
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = s.erase ? 26 : 3;
    if (p.length === 1) { ctx.beginPath(); ctx.arc(p[0][0], p[0][1], ctx.lineWidth / 2, 0, Math.PI * 2); ctx.fill(); return; }
    ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
    for (var i = 1; i < p.length - 1; i++) ctx.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
    ctx.lineTo(p[p.length - 1][0], p[p.length - 1][1]);
    ctx.stroke();
  }
  function size() {
    if (!cv || !wrap) return;
    var w = wrap.clientWidth, h = wrap.clientHeight, dpr = window.devicePixelRatio || 1;
    if (!w || !h) return;
    if (W && strokes.length && w !== W) { // rescale strokes if the size changed
      var k = w / W;
      strokes.forEach(function (s) { s.pts = s.pts.map(function (q) { return [q[0] * k, q[1] * (h / H)]; }); });
    }
    W = w; H = h;
    cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    paint();
  }
  function pt(e) { var r = cv.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
  function down(e) {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    e.preventDefault();
    if (drawing) return; // ignore extra fingers
    drawing = true; pid = e.pointerId;
    try { cv.setPointerCapture(pid); } catch (er) {}
    cur = { pts: [pt(e)], colour: colour, erase: erasing };
    strokes.push(cur); paint();
  }
  function move(e) {
    if (!drawing || e.pointerId !== pid) return;
    e.preventDefault();
    var list = e.getCoalescedEvents ? e.getCoalescedEvents() : null;
    if (!list || !list.length) list = [e];
    for (var i = 0; i < list.length; i++) cur.pts.push(pt(list[i]));
    paint();
  }
  function up(e) {
    if (!drawing || (e && e.pointerId !== pid)) return;
    drawing = false; cur = null; pid = null;
  }
  function stopTouch(e) { if (e.cancelable) e.preventDefault(); }

  G.LEQChalk = {
    mount: function (canvas, wrapEl, saved) {
      cv = canvas; wrap = wrapEl; ctx = cv.getContext('2d');
      strokes = saved || []; drawing = false; cur = null;
      cv.addEventListener('pointerdown', down);
      cv.addEventListener('pointermove', move);
      cv.addEventListener('pointerup', up);
      cv.addEventListener('pointercancel', up);
      cv.addEventListener('lostpointercapture', up);
      // iOS Safari: block scrolling/zooming while the finger is on the board
      cv.addEventListener('touchstart', stopTouch, { passive: false });
      cv.addEventListener('touchmove', stopTouch, { passive: false });
      size();
    },
    resize: size,
    strokes: function () { return strokes; },
    count: function () { return strokes.length; },
    setColour: function (c) { colour = c; erasing = false; },
    colour: function () { return colour; },
    setEraser: function (on) { erasing = on; },
    eraser: function () { return erasing; },
    undo: function () { strokes.pop(); paint(); },
    clear: function () { strokes.length = 0; paint(); }
  };
  window.addEventListener('resize', function () { size(); });
})(window);
