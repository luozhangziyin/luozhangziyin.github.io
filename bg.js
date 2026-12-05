/* Background effects: repelling dot field, cursor light, and the effects toggle.
   The drifting aurora + cursor glow are CSS (styles.css, keyed off
   html[data-effects]); this script renders the dot canvas and manages the on/off
   toggle, persisted in localStorage. Reduced-motion and touch devices get static
   dots only. */
(function () {
  var root = document.documentElement;
  var KEY = 'zyl-site-effects';
  var reduce = !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var hasHover = !!(window.matchMedia && window.matchMedia('(hover: hover)').matches);
  var interactive = hasHover && !reduce;

  var canvas = document.createElement('canvas');
  canvas.style.position = 'fixed';
  canvas.style.top = '0';
  canvas.style.left = '0';
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.zIndex = '0';
  canvas.style.pointerEvents = 'none';
  document.body.appendChild(canvas);
  var ctx = canvas.getContext('2d');

  var DPR = Math.min(window.devicePixelRatio || 1, 2);
  var SPACING = 22;
  var RADIUS = 1.5;
  var REPEL_R = 70;
  var PUSH = 14;
  var EASE = 0.16;

  var dots = [];
  var W = 0, H = 0;
  var mouse = { x: -1e4, y: -1e4 };
  var color = 'rgba(26, 28, 30, 0.25)';
  var running = false;
  var currentOn = true;

  function readColor() {
    var v = getComputedStyle(root).getPropertyValue('--bg-dot');
    v = (v || '').trim();
    if (v) color = v;
  }

  function buildDots() {
    dots = [];
    var cols = Math.ceil(W / SPACING) + 1;
    var rows = Math.ceil(H / SPACING) + 1;
    for (var r = 0; r < rows; r++) {
      for (var c = 0; c < cols; c++) {
        var x = c * SPACING;
        var y = r * SPACING;
        dots.push({ hx: x, hy: y, x: x, y: y });
      }
    }
  }

  function sizeCanvas() {
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.floor(W * DPR);
    canvas.height = Math.floor(H * DPR);
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    buildDots();
  }

  function draw() {
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = color;
    ctx.beginPath();
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      ctx.moveTo(d.x + RADIUS, d.y);
      ctx.arc(d.x, d.y, RADIUS, 0, Math.PI * 2);
    }
    ctx.fill();
  }

  function step() {
    if (!running) return;
    var R2 = REPEL_R * REPEL_R;
    for (var i = 0; i < dots.length; i++) {
      var d = dots[i];
      var dx = d.x - mouse.x;
      var dy = d.y - mouse.y;
      var d2 = dx * dx + dy * dy;
      var tx = d.hx, ty = d.hy;
      if (d2 < R2 && d2 > 0.0001) {
        var dist = Math.sqrt(d2);
        var f = 1 - dist / REPEL_R;
        tx = d.hx + (dx / dist) * f * PUSH;
        ty = d.hy + (dy / dist) * f * PUSH;
      }
      d.x += (tx - d.x) * EASE;
      d.y += (ty - d.y) * EASE;
    }
    draw();
    requestAnimationFrame(step);
  }

  function onMove(e) {
    mouse.x = e.clientX;
    mouse.y = e.clientY;
    root.style.setProperty('--mx', e.clientX + 'px');
    root.style.setProperty('--my', e.clientY + 'px');
  }

  function isOn() {
    try { return window.localStorage.getItem(KEY) !== 'off'; } catch (e) { return true; }
  }

  function applyEffects(on) {
    currentOn = on;
    root.setAttribute('data-effects', on ? 'on' : 'off');
    var btn = document.getElementById('effects-toggle');
    if (btn) btn.setAttribute('aria-pressed', on ? 'true' : 'false');
    canvas.style.display = on ? '' : 'none';
    if (on) {
      if (interactive) {
        if (!running) { running = true; requestAnimationFrame(step); }
      } else {
        draw();
      }
    } else {
      running = false;
    }
  }

  readColor();
  sizeCanvas();
  applyEffects(isOn());

  if (interactive) {
    window.addEventListener('mousemove', onMove, { passive: true });
  }

  window.addEventListener('resize', function () {
    sizeCanvas();
    if (!interactive && currentOn) draw();
  }, { passive: true });

  if (window.matchMedia) {
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function () {
      readColor();
      if (!interactive && currentOn) draw();
    });
  }

  var btn = document.getElementById('effects-toggle');
  if (btn) {
    btn.addEventListener('click', function () {
      var next = !isOn();
      try { window.localStorage.setItem(KEY, next ? 'on' : 'off'); } catch (e) {}
      applyEffects(next);
    });
  }
})();
