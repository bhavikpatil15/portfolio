/*!
 * swarm-rebuild.js: scan-and-rebuild intro. No dependencies.
 * <script src="swarm-rebuild.js" data-agents="14" data-speed="1" data-line="0.88"
 *         data-bg="#000" data-accent="#3D8BFF"></script>
 * Place it as the first tag inside <body>. Mark the logo with data-sr-logo,
 * anything to leave alone with data-sr-skip, and replay buttons with data-sr-replay.
 */
(function () {
  "use strict";

  var script = document.currentScript;
  var ds = (script && script.dataset) || {};
  var noop = function () {};

  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    window.SwarmRebuild = { replay: noop, skip: noop, setSpeed: noop, tour: noop, layers: function () { return 0; },
      ready: Promise.resolve(), restore: noop };
    return;
  }

  // ---------- Config ----------
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }
  var smallScreen = window.innerWidth < 640;
  var agentCount = clamp(parseInt(ds.agents, 10) || 14, 1, smallScreen ? 8 : 40);
  var speed = [1, 2, 4].indexOf(parseInt(ds.speed, 10)) >= 0 ? parseInt(ds.speed, 10) : 1;
  var lineFrac = clamp(parseFloat(ds.line) || 0.88, 0.3, 0.98);
  var bg = ds.bg || "#000";
  var accent = ds.accent || "#3D8BFF";

  var COLORS = ["#FF5C8A", "#FFC233", "#A970FF", "#2DD4BF", "#4ADE80", "#FF8A3D", "#38BDF8", "#F43F5E",
    "#C084FC", "#FACC15", "#34D399", "#60A5FA", "#FB7185", "#F97316", "#22D3EE", "#A3E635"];
  var NAMES = ["Ada", "Bo", "Cyd", "Dex", "Eli", "Fen", "Gus", "Hal", "Ivy", "Jun", "Kai", "Lux", "Mo", "Nia", "Oz", "Pip"];

  // ---------- Styles (every class and id is prefixed sr-) ----------
  var CSS = [
    "#sr-root,#sr-scan,#sr-agents{position:fixed;inset:0;pointer-events:none}",
    "#sr-root{z-index:2147483000}",
    "#sr-canvas{position:absolute;inset:0;width:100%;height:100%}",
    "#sr-scan{z-index:2147483001;background:" + bg + ";display:flex;align-items:center;justify-content:center;transition:opacity .55s ease}",
    "#sr-scan.sr-gone{opacity:0}",
    "#sr-agents{z-index:2147483002;overflow:hidden}",
    "#sr-hud{position:fixed;z-index:2147483003;left:50%;bottom:calc(18px + env(safe-area-inset-bottom,0px));transform:translateX(-50%);" +
      "display:flex;gap:10px;align-items:center;padding:8px 8px 8px 12px;background:rgba(22,23,27,.9);" +
      "backdrop-filter:blur(14px);-webkit-backdrop-filter:blur(14px);border:1px solid rgba(255,255,255,.1);border-radius:13px;" +
      "font:500 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;color:#cfd2da;white-space:nowrap;max-width:calc(100vw - 24px)}",
    "#sr-hud .sr-avs{display:flex;align-items:center}",
    ".sr-av{width:20px;height:20px;border-radius:50%;border:2px solid #16171b;margin-left:-6px;display:inline-flex;align-items:center;" +
      "justify-content:center;font:700 9px/1 system-ui,sans-serif;color:#0b0b10}",
    ".sr-av:first-child{margin-left:0}",
    "#sr-hud .sr-bar{width:64px;height:4px;border-radius:4px;background:rgba(255,255,255,.12);overflow:hidden}",
    "#sr-hud .sr-bar i{display:block;height:100%;width:0;background:" + accent + ";transition:width .25s linear}",
    "#sr-hud .sr-st{color:#fff}",
    ".sr-btn{background:rgba(255,255,255,.07);border:1px solid rgba(255,255,255,.12);color:#fff;border-radius:8px;padding:6px 9px;" +
      "font:500 11px/1 ui-monospace,SFMono-Regular,Menlo,monospace;cursor:pointer;pointer-events:auto}",
    ".sr-btn:hover{background:rgba(255,255,255,.14)}",
    "@media (max-width:559px){#sr-hud .sr-avs,#sr-hud .sr-bar,#sr-hud .sr-agc{display:none!important}}",
    ".sr-square{width:64px;height:64px;border-radius:18px;background:rgba(255,255,255,.06);border:1px solid rgba(255,255,255,.14);" +
      "backdrop-filter:blur(12px);-webkit-backdrop-filter:blur(12px);display:flex;align-items:center;justify-content:center;" +
      "animation:sr-pulse 1.6s ease-in-out infinite}",
    "@keyframes sr-pulse{0%,100%{transform:scale(1)}50%{transform:scale(1.06)}}",
    ".sr-logo{display:flex;align-items:center;justify-content:center;max-width:40px;max-height:40px;overflow:hidden}",
    ".sr-logo svg,.sr-logo img{max-width:40px;max-height:40px;width:auto;height:auto}",
    ".sr-agent{position:absolute;left:0;top:0;width:18px;height:24px;will-change:transform;opacity:0;transition:opacity .3s ease}",
    ".sr-arrow{position:absolute;left:-2px;top:-2px;filter:drop-shadow(0 2px 2px rgba(0,0,0,.45))}",
    ".sr-ibeam{position:absolute;left:-6px;top:-2px;display:none}",
    ".sr-tag{position:absolute;left:14px;top:14px;padding:2px 6px;border-radius:999px;color:#0b0b10;" +
      "font:600 10.5px/1.2 system-ui,-apple-system,Segoe UI,sans-serif;display:none;white-space:nowrap}",
    ".sr-agent.sr-on .sr-tag{display:block}",
    ".sr-caret{position:fixed;left:0;top:0;width:2px;height:20px;display:none;pointer-events:none}",
    ".sr-frame{position:fixed;left:0;top:0;border:1px solid " + accent + ";box-sizing:border-box;pointer-events:none}",
    ".sr-h{position:absolute;width:7px;height:7px;background:#fff;border:1px solid " + accent + ";box-sizing:border-box;margin:-4px 0 0 -4px}",
    ".sr-size{position:absolute;left:50%;top:100%;transform:translate(-50%,6px);background:" + accent + ";color:#fff;" +
      "font:500 10px/1 ui-monospace,SFMono-Regular,Menlo,monospace;padding:3px 6px;border-radius:4px;white-space:nowrap}",
    ".sr-hide-paint{background:transparent!important;background-image:none!important;border-color:transparent!important;" +
      "box-shadow:none!important;outline:none!important}",
    ".sr-hide-media{opacity:0!important}",
    ".sr-rest{color:transparent!important;-webkit-text-fill-color:transparent!important;-webkit-text-stroke-color:transparent!important}",
    ".sr-reveal{transition:background-color .45s,border-color .45s,box-shadow .6s,opacity .45s!important}",
    ".sr-lock,.sr-lock body{overflow:hidden!important}",
    "html.sr-lock{scrollbar-gutter:stable}"
  ].join("\n");

  // ---------- Boot immediately ----------
  var root = document.documentElement;
  var styleEl = document.createElement("style");
  styleEl.id = "sr-style";
  styleEl.textContent = CSS;
  root.appendChild(styleEl);

  var rootEl = document.createElement("div");
  rootEl.id = "sr-root";
  var canvas = document.createElement("canvas");
  canvas.id = "sr-canvas";
  rootEl.appendChild(canvas);

  var scanEl = document.createElement("div");
  scanEl.id = "sr-scan";
  var square = document.createElement("div");
  square.className = "sr-square";
  scanEl.appendChild(square);

  var agentsEl = document.createElement("div");
  agentsEl.id = "sr-agents";

  var hudEl = document.createElement("div");
  hudEl.id = "sr-hud";
  hudEl.innerHTML =
    '<div class="sr-avs"></div>' +
    '<span class="sr-st">Scanning</span>' +
    '<span class="sr-bar sr-barw"><i></i></span>' +
    '<span class="sr-agc"></span>' +
    '<button type="button" class="sr-btn sr-tour">Tour</button>' +
    '<button type="button" class="sr-btn sr-speed">1&times;</button>' +
    '<button type="button" class="sr-btn sr-close" aria-label="Skip">&times;</button>';

  root.appendChild(rootEl);
  root.appendChild(scanEl);
  root.appendChild(agentsEl);
  root.appendChild(hudEl);
  root.classList.add("sr-lock");
  try { history.scrollRestoration = "manual"; } catch (e) { /* unsupported */ }

  var elStatus = hudEl.querySelector(".sr-st");
  var elBar = hudEl.querySelector(".sr-bar i");
  var elAgc = hudEl.querySelector(".sr-agc");
  var elAvs = hudEl.querySelector(".sr-avs");
  var elTour = hudEl.querySelector(".sr-tour");
  var elSpeed = hudEl.querySelector(".sr-speed");
  var elClose = hudEl.querySelector(".sr-close");

  // ---------- Agents ----------
  var agents = [];
  var ctx = canvas.getContext("2d");
  for (var i = 0; i < agentCount; i++) {
    var color = COLORS[i % COLORS.length];
    var name = NAMES[i % NAMES.length];
    var el = document.createElement("div");
    el.className = "sr-agent";
    el.innerHTML =
      '<svg class="sr-arrow" width="18" height="24" viewBox="-2 -2 18 24">' +
      '<path d="M0 0V16.5L4.6 12.4L7.6 19L10.4 17.8L7.5 11.3H13.4Z" fill="' + color +
      '" stroke="#fff" stroke-width="1.5" stroke-linejoin="round"/></svg>' +
      '<svg class="sr-ibeam" width="14" height="22" viewBox="0 0 14 22"><path d="M3 2H11M7 2V20M3 20H11" stroke="' +
      color + '" stroke-width="1.6" fill="none"/></svg>' +
      '<span class="sr-tag" style="background:' + color + '">' + name + "</span>";
    agentsEl.appendChild(el);
    var caret = document.createElement("div");
    caret.className = "sr-caret";
    caret.style.background = color;
    rootEl.appendChild(caret);
    var flock = i % 3;
    agents.push({
      el: el,
      arrow: el.querySelector(".sr-arrow"),
      ibeam: el.querySelector(".sr-ibeam"),
      caret: caret,
      color: color,
      name: name,
      x: -60, y: -60, angle: 0,
      flock: flock,
      dir: flock === 1 ? -1 : 1,
      phase0: flock * (Math.PI * 2 / 3) + (i / 3) * 0.5,
      omega: 1.4 + Math.random() * 0.6,
      ph: Math.random() * Math.PI * 2,
      wf: 0.6 + Math.random() * 0.8,
      job: null,
      wander: null,
      wanderAt: 0
    });
  }
  var avHtml = agents.slice(0, 5).map(function (a) {
    return '<span class="sr-av" style="background:' + a.color + '">' + a.name.charAt(0) + "</span>";
  }).join("");
  elAvs.innerHTML = avHtml;
  elAvs.style.display = "none";

  // ---------- Canvas: grid, build line, rulers, guides ----------
  var dpr = 1;
  function sizeCanvas() {
    dpr = Math.min(2, window.devicePixelRatio || 1);
    canvas.width = Math.round(window.innerWidth * dpr);
    canvas.height = Math.round(window.innerHeight * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  sizeCanvas();
  window.addEventListener("resize", function () { sizeCanvas(); trigDirty = true; }, { passive: true });

  // ---------- Layer collection ----------
  var SKIP = { SCRIPT: 1, STYLE: 1, TEMPLATE: 1, META: 1, BR: 1, NOSCRIPT: 1, LINK: 1, TITLE: 1 };
  var MEDIA = { IMG: 1, SVG: 1, CANVAS: 1, VIDEO: 1, AUDIO: 1, PICTURE: 1, INPUT: 1, TEXTAREA: 1, SELECT: 1,
    IFRAME: 1, HR: 1, PROGRESS: 1, METER: 1, OBJECT: 1, EMBED: 1 };
  var layers = [];

  function alphaOf(c) {
    if (!c || c === "transparent") return 0;
    var m = /rgba?\(([^)]+)\)/.exec(c);
    if (!m) return 1;
    var p = m[1].split(/[\s,\/]+/).filter(Boolean);
    return p.length === 4 ? parseFloat(p[3]) : 1;
  }

  function hasBox(cs) {
    if (alphaOf(cs.backgroundColor) > 0) return true;
    if (cs.backgroundImage && cs.backgroundImage !== "none") return true;
    if (cs.boxShadow && cs.boxShadow !== "none") return true;
    var sides = ["Top", "Right", "Bottom", "Left"];
    for (var s = 0; s < sides.length; s++) {
      if (parseFloat(cs["border" + sides[s] + "Width"]) > 0 && cs["border" + sides[s] + "Style"] !== "none" &&
          alphaOf(cs["border" + sides[s] + "Color"]) > 0) return true;
    }
    return false;
  }

  function newLayer(el, kind, box, text, parent, orig) {
    return { el: el, kind: kind, box: box, text: text, parent: parent, orig: orig,
      state: "pending", triggered: false, instant: false, started: false, rect: null };
  }

  function processEl(el, parentLayer) {
    var tag = el.tagName.toUpperCase();
    if (SKIP[tag] || el.hasAttribute("data-sr-skip") || el.classList.contains("sr-tn")) return;
    if (el.id && el.id.indexOf("sr-") === 0) return;
    var cs = window.getComputedStyle(el);
    if (cs.display === "none") return;

    if (MEDIA[tag]) {
      layers.push(newLayer(el, "media", false, false, parentLayer, null));
      return;
    }
    var box = hasBox(cs);
    var hasKids = el.children.length > 0;
    var text = !hasKids && (el.textContent || "").trim() !== "";
    var self = null;
    if (box || text) {
      self = newLayer(el, "el", box, text, parentLayer, text ? el.textContent : null);
      layers.push(self);
    }
    var pl = self || parentLayer;
    if (hasKids) {
      Array.prototype.slice.call(el.childNodes).forEach(function (n) {
        if (n.nodeType === 3 && n.nodeValue.trim() !== "") {
          var span = document.createElement("span");
          span.className = "sr-tn";
          el.insertBefore(span, n);
          span.appendChild(n);
          layers.push(newLayer(span, "tn", false, true, pl, span.textContent));
        }
      });
      Array.prototype.slice.call(el.children).forEach(function (child) { processEl(child, pl); });
    }
  }

  function collect() {
    layers = [];
    Array.prototype.slice.call(document.body.children).forEach(function (child) { processEl(child, null); });
  }

  // ---------- Hide / reveal helpers ----------
  function setTextHidden(el, text) {
    el.textContent = "";
    var w = document.createElement("span");
    w.className = "sr-w";
    var typed = document.createElement("span");
    typed.className = "sr-typed";
    var rest = document.createElement("span");
    rest.className = "sr-rest";
    rest.textContent = text;
    w.appendChild(typed);
    w.appendChild(rest);
    el.appendChild(w);
  }

  function hideLayer(L) {
    if (L.kind === "media") { L.el.classList.add("sr-hide-media"); return; }
    if (L.box) L.el.classList.add("sr-hide-paint");
    if (L.text) setTextHidden(L.el, L.orig);
  }

  function restoreText(L) {
    if (!L.text) return;
    L.el.textContent = L.orig;
  }

  function finishInstant(L) {
    if (L.state === "done") return;
    L.state = "done";
    L.el.classList.remove("sr-hide-paint", "sr-hide-media");
    restoreText(L);
    doneCount++;
  }

  function fillLayer(L) {
    L.el.classList.remove("sr-hide-paint", "sr-hide-media");
    L.el.classList.add("sr-reveal");
    setTimeout(function () { L.el.classList.remove("sr-reveal"); }, 800 / speed);
  }

  function hideAll() {
    layers.forEach(hideLayer);
  }

  // ---------- Scan screen ----------
  var scanStart = 0;
  var SCAN_MS = 1900;
  function fillSquare() {
    var logo = document.querySelector("[data-sr-logo]");
    if (logo) {
      var clone = logo.cloneNode(true);
      clone.removeAttribute("data-sr-logo");
      clone.classList.add("sr-logo");
      square.appendChild(clone);
    } else {
      square.innerHTML =
        '<svg width="30" height="30" viewBox="0 0 24 24"><path d="M12 0C12.6 7.4 16.6 11.4 24 12C16.6 12.6 12.6 16.6 12 24C11.4 16.6 7.4 12.6 0 12C7.4 11.4 11.4 7.4 12 0Z" fill="#fff"/></svg>';
    }
  }

  function ensureScan() {
    if (!scanEl.isConnected) root.insertBefore(scanEl, agentsEl);
    scanEl.classList.remove("sr-gone");
    root.classList.add("sr-lock");
  }

  function resetAgentsToEdges() {
    var W = window.innerWidth, H = window.innerHeight;
    agents.forEach(function (a, i) {
      var edge = i % 4;
      a.x = edge === 0 ? -40 : edge === 1 ? W + 40 : Math.random() * W;
      a.y = edge === 2 ? H + 40 : edge === 3 ? -40 : Math.random() * H;
      a.el.style.opacity = "1";
    });
  }

  function scanStep(now) {
    var t = now - scanStart;
    var dt = 0;
    var D = SCAN_MS / speed;
    var W = window.innerWidth, H = window.innerHeight;
    var cx = W / 2, cy = H / 2;
    var rx = Math.min(W * 0.32, 230), ry = Math.min(H * 0.28, 170);
    var secs = t / 1000;
    agents.forEach(function (a) {
      var ang = a.phase0 + a.dir * secs * a.omega * speed;
      var tx = cx + Math.cos(ang) * rx + Math.sin(secs * a.wf + a.ph) * 10;
      var ty = cy + Math.sin(ang) * ry + Math.cos(secs * a.wf * 0.8 + a.ph * 1.3) * 10;
      var f = 1 - Math.exp(-5.5 * speed * (scanDt || 0.016));
      var px = a.x, py = a.y;
      a.x += (tx - a.x) * f;
      a.y += (ty - a.y) * f;
      var vx = (a.x - px), vy = (a.y - py);
      if (Math.hypot(vx, vy) > 0.2) a.angle = Math.atan2(vy, vx) * 180 / Math.PI + 135;
      a.el.style.transform = "translate3d(" + a.x.toFixed(1) + "px," + a.y.toFixed(1) + "px,0) rotate(" + a.angle.toFixed(1) + "deg)";
    });
    var shown = Math.min(layers.length, Math.floor(layers.length * clamp(t / D, 0, 1)));
    setStatus("Scanning page… " + shown.toLocaleString() + " layers");
    if (t >= D) endScan(now);
  }

  var scanDt = 0.016;
  function endScan(now) {
    scanEl.classList.add("sr-gone");
    setTimeout(function () {
      if (scanEl.isConnected) scanEl.remove();
      if (phase === "build") root.classList.remove("sr-lock");
    }, 550);
    root.classList.remove("sr-lock");
    phase = "build";
    buildStart = now;
    trigDirty = true;
    setStatus("");
    elAvs.style.display = "flex";
    elAgc.textContent = agents.length + " agents";
  }

  // ---------- Build phase state ----------
  var phase = "scan";
  var buildStart = 0;
  var doneCount = 0;
  var lastTrig = -1e9;
  var trigDirty = true;
  var pendingTriggered = 0;
  var guideAlpha = 0;
  var lastBusy = -1e9;
  var tourOn = false;
  var tourV = 0;
  var readyResolve;
  var readyPromise = new Promise(function (res) { readyResolve = res; });
  var frames = []; // active frame + label pairs for the guides

  function setStatus(s) { if (s) elStatus.textContent = s; }

  // Read every unfinished layer's rect; decide triggers and instant finishes.
  function triggerScan(now) {
    var W = window.innerWidth, H = window.innerHeight;
    var line = lineFrac * H;
    pendingTriggered = 0;
    layers.forEach(function (L) {
      if (L.state === "done") return;
      var r = L.el.getBoundingClientRect();
      L.rect = { left: r.left, top: r.top, width: r.width, height: r.height, right: r.right, bottom: r.bottom };
      if (r.bottom < -60) { L.instant = true; return; }
      if (!L.triggered && r.top < line) L.triggered = true;
      if (L.triggered && (r.width === 0 || r.height === 0 || r.right < 0 || r.left > W)) L.instant = true;
      if (L.state === "pending" && L.triggered && !L.instant) pendingTriggered++;
    });
    lastTrig = now;
    trigDirty = false;
  }

  function applyInstant() {
    layers.forEach(function (L) {
      if (L.instant && L.state === "pending") finishInstant(L);
    });
  }

  function pickFor(a) {
    var best = null, bestS = Infinity;
    for (var i = 0; i < layers.length; i++) {
      var L = layers[i];
      if (L.state !== "pending" || !L.triggered || L.instant || !L.rect) continue;
      if (L.parent && L.parent.state === "pending") continue;
      var s = L.rect.top + 0.3 * Math.hypot(L.rect.left - a.x, L.rect.top - a.y);
      if (s < bestS) { bestS = s; best = L; }
    }
    return best;
  }

  function startJob(a, L, now) {
    L.state = "busy";
    L.started = true;
    a.job = { L: L, phase: "travel", t: 0, live: null, frame: null, label: null, typedN: 0, total: 0, typedEl: null, restEl: null };
    a.el.classList.add("sr-on");
    a.wander = null;
    a.job.dur = 0;
    a.job.k = 6 + 3 * speed;
    a.job.buildStart = now;
  }

  function setShape(a, type) {
    a.arrow.style.display = type === "arrow" ? "block" : "none";
    a.ibeam.style.display = type === "ibeam" ? "block" : "none";
  }

  function makeFrame(a, L) {
    var f = document.createElement("div");
    f.className = "sr-frame";
    var handles = L.kind !== "tn" && !(L.text && !L.box && L.kind !== "media");
    if (!(L.text && !L.box && L.kind !== "media")) {
      ["left:0;top:0", "left:100%;top:0", "left:0;top:100%", "left:100%;top:100%"].forEach(function (pos) {
        var h = document.createElement("i");
        h.className = "sr-h";
        h.setAttribute("style", pos);
        f.appendChild(h);
      });
    }
    var lab = document.createElement("span");
    lab.className = "sr-size";
    f.appendChild(lab);
    rootEl.appendChild(f);
    return { el: f, label: lab, handles: handles };
  }

  function placeFrame(job, r, wOverride, hOverride) {
    if (!job.frame) return;
    var w = wOverride == null ? r.width : wOverride;
    var h = hOverride == null ? r.height : hOverride;
    var f = job.frame.el.style;
    f.left = r.left + "px";
    f.top = r.top + "px";
    f.width = w + "px";
    f.height = h + "px";
    job.frame.label.textContent = Math.round(w) + " × " + Math.round(h);
  }

  function endJob(a, now) {
    var job = a.job;
    if (job && job.frame) {
      job.frame.el.remove();
    }
    if (job && job.L.state !== "done") finishInstant(job.L);
    a.job = null;
    a.el.classList.remove("sr-on");
    setShape(a, "arrow");
    a.caret.style.display = "none";
  }

  function easeOutCubic(p) { return 1 - Math.pow(1 - p, 3); }

  function jobStep(a, dt, now) {
    var job = a.job;
    var L = job.L;
    var r = job.live; // read this frame in the read pass
    if (!r || L.state === "done") { endJob(a, now); return; }
    var box = L.box || L.kind === "media";
    job.t += dt;

    if (job.phase === "travel") {
      var tx = r.left, ty = r.top;
      if (L.text && !box) { var rects = L.el.getClientRects(); if (rects.length) { tx = rects[0].left; ty = rects[0].top + rects[0].height / 2; } }
      var f = 1 - Math.exp(-job.k * dt);
      var px = a.x, py = a.y;
      a.x += (tx - a.x) * f;
      a.y += (ty - a.y) * f;
      var vx = a.x - px, vy = a.y - py;
      if (Math.hypot(vx, vy) > 0.2) a.angle = Math.atan2(vy, vx) * 180 / Math.PI + 135;
      var limit = 1.2 / speed;
      if (Math.hypot(tx - a.x, ty - a.y) < 2 || job.t >= limit) {
        job.frame = makeFrame(a, L);
        placeFrame(job, r);
        setShape(a, "arrow");
        job.phase = box ? "draw" : "type";
        job.t = 0;
        job.dur = (0.22 + Math.min(0.34, Math.sqrt(r.width * r.height) / 1600)) / speed;
        if (!box) { job.phase = "type"; }
        if (!box && L.text) { job.phase = "type"; }
      }
      placeCursor(a, a.x, a.y);
      return;
    }

    if (job.phase === "draw") {
      var p = clamp(job.t / job.dur, 0, 1);
      var e = easeOutCubic(p);
      placeFrame(job, r, r.width * e, r.height * e);
      placeCursor(a, r.left + r.width * e, r.top + r.height * e);
      a.angle = a.angle + (0 - a.angle) * (1 - Math.exp(-6 * dt));
      if (p >= 1) {
        job.phase = "fill";
        job.t = 0;
        fillLayer(L);
      }
      return;
    }

    if (job.phase === "fill") {
      var wd = 0.32 / speed;
      var wp = clamp(job.t / wd, 0, 1);
      a.angle = Math.sin(wp * Math.PI * 2) * 8;
      placeFrame(job, r);
      placeCursor(a, r.left + r.width, r.top + r.height);
      if (wp >= 1) {
        a.angle = 0;
        job.t = 0;
        if (L.text) {
          job.phase = "type";
          job.total = L.orig.length;
          job.typeDur = clamp(job.total * 18, 250, 1300) / speed;
          job.typedEl = L.el.querySelector(".sr-typed");
          job.restEl = L.el.querySelector(".sr-rest");
          setShape(a, "ibeam");
          a.caret.style.display = "block";
        } else {
          job.phase = "hold";
        }
      }
      return;
    }

    if (job.phase === "type") {
      if (!job.typedEl || !job.restEl) { job.phase = "hold"; job.t = 0; return; }
      var tp = clamp(job.t / job.typeDur, 0, 1);
      var n = Math.floor(job.total * tp);
      if (n !== job.typedN) {
        job.typedN = n;
        job.typedEl.textContent = L.orig.slice(0, n);
        job.restEl.textContent = L.orig.slice(n);
      }
      placeFrame(job, r);
      var cx = 0, cy = 0, ch = 20;
      var rects = job.typedEl.getClientRects();
      if (n > 0 && rects.length) {
        var lr = rects[rects.length - 1];
        cx = lr.right; cy = lr.top; ch = lr.height;
      } else {
        var rr = job.restEl.getClientRects();
        if (rr.length) { cx = rr[0].left; cy = rr[0].top; ch = rr[0].height; } else { cx = r.left; cy = r.top; ch = r.height; }
      }
      placeCursor(a, cx, cy);
      a.caret.style.left = cx + "px";
      a.caret.style.top = cy + "px";
      a.caret.style.height = ch + "px";
      if (tp >= 1) {
        job.phase = "hold";
        job.t = 0;
        a.caret.style.display = "none";
      }
      return;
    }

    if (job.phase === "hold") {
      placeFrame(job, r);
      if (job.t >= 0.16 / speed) {
        restoreText(L);
        job.phase = "fade";
        job.t = 0;
      }
      return;
    }

    if (job.phase === "fade") {
      var fp = clamp(job.t / (0.25 / speed), 0, 1);
      if (job.frame) job.frame.el.style.opacity = String(1 - fp);
      if (fp >= 1) {
        L.state = "done";
        doneCount++;
        endJob(a, now);
      }
    }
  }

  function placeCursor(a, x, y) {
    a.x = x;
    a.y = y;
  }

  function wanderStep(a, dt, now) {
    var W = window.innerWidth, H = window.innerHeight;
    if (!a.wander || now >= a.wanderAt) {
      a.wander = { x: Math.random() * W, y: Math.random() * H * 0.88 };
      a.wanderAt = now + (1200 + Math.random() * 2000) / (speed > 1 ? 1 : 1);
    }
    var f = 1 - Math.exp(-1.4 * dt);
    a.x += (a.wander.x - a.x) * f;
    a.y += (a.wander.y - a.y) * f;
    a.angle = a.angle + (0 - a.angle) * (1 - Math.exp(-6 * dt));
  }

  function writeAgent(a) {
    a.el.style.transform = "translate3d(" + a.x.toFixed(1) + "px," + a.y.toFixed(1) + "px,0) rotate(" + a.angle.toFixed(1) + "deg)";
    if (a.caret.style.display === "block") return;
  }

  // ---------- Guides canvas (rulers, build line, dotted lines) ----------
  function guidesStep(dt, now) {
    var W = window.innerWidth, H = window.innerHeight;
    var busy = agents.some(function (a) { return a.job; });
    if (busy) lastBusy = now;
    var target = (now - lastBusy < 1200) ? 1 : 0;
    guideAlpha += (target - guideAlpha) * (1 - Math.exp(-6 * dt));
    ctx.clearRect(0, 0, W, H);
    if (guideAlpha < 0.01) return;
    ctx.globalAlpha = guideAlpha;

    // faint grid
    ctx.strokeStyle = "rgba(255,255,255,.03)";
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (var gx = 0.5; gx < W; gx += 64) { ctx.moveTo(gx, 0); ctx.lineTo(gx, H); }
    for (var gy = 0.5; gy < H; gy += 64) { ctx.moveTo(0, gy); ctx.lineTo(W, gy); }
    ctx.stroke();

    // build line
    var by = Math.round(lineFrac * H) + 0.5;
    ctx.strokeStyle = "#FF453A";
    ctx.beginPath();
    ctx.moveTo(0, by);
    ctx.lineTo(W, by);
    ctx.stroke();
    ctx.fillStyle = "#FF453A";
    ctx.font = "600 10px ui-monospace,Menlo,monospace";
    ctx.textAlign = "right";
    ctx.fillText("BUILD LINE", W - 12, by - 6);
    ctx.textAlign = "left";

    // active frames
    var actives = agents.filter(function (a) { return a.job && a.job.frame; });
    var showRulers = W >= 700;
    var RT = 20;

    actives.forEach(function (a) {
      var f = a.job.frame.el.getBoundingClientRect();
      ctx.save();
      ctx.setLineDash([2, 3]);
      ctx.strokeStyle = accent;
      ctx.globalAlpha = guideAlpha * 0.55;
      ctx.beginPath();
      ctx.moveTo(f.left, f.top + 0.5);
      ctx.lineTo(showRulers ? RT : 0, f.top + 0.5);
      ctx.moveTo(f.left + 0.5, f.top);
      ctx.lineTo(f.left + 0.5, showRulers ? RT : 0);
      ctx.stroke();
      ctx.restore();
    });

    if (showRulers) {
      var sx = window.scrollX, sy = window.scrollY;
      ctx.fillStyle = "rgba(17,18,22,.96)";
      ctx.fillRect(0, 0, W, RT);
      ctx.fillRect(0, 0, RT, H);
      ctx.strokeStyle = "rgba(255,255,255,.35)";
      ctx.fillStyle = "rgba(255,255,255,.7)";
      ctx.font = "9px ui-monospace,Menlo,monospace";
      ctx.beginPath();
      for (var px = Math.ceil(sx / 10) * 10; px <= sx + W; px += 10) {
        var x = px - sx + 0.5;
        var len = px % 100 === 0 ? RT : px % 50 === 0 ? 7 : 4;
        ctx.moveTo(x, RT);
        ctx.lineTo(x, RT - len);
        if (px % 100 === 0) ctx.fillText(String(px), x + 3, 9);
      }
      for (var py = Math.ceil(sy / 10) * 10; py <= sy + H; py += 10) {
        var y = py - sy + 0.5;
        var lenY = py % 100 === 0 ? RT : py % 50 === 0 ? 7 : 4;
        ctx.moveTo(RT, y);
        ctx.lineTo(RT - lenY, y);
        if (py % 100 === 0) {
          ctx.save();
          ctx.translate(9, y + 3);
          ctx.rotate(-Math.PI / 2);
          ctx.fillText(String(py), 0, 0);
          ctx.restore();
        }
      }
      ctx.stroke();
      // shade the span of every active frame on both rulers
      ctx.globalAlpha = guideAlpha * 0.3;
      ctx.fillStyle = accent;
      actives.forEach(function (a) {
        var f = a.job.frame.el.getBoundingClientRect();
        ctx.fillRect(f.left, 0, f.width, RT);
        ctx.fillRect(0, f.top, RT, f.height);
      });
      ctx.globalAlpha = guideAlpha;
    }
    ctx.globalAlpha = 1;
  }

  // ---------- Toolbar ----------
  var hudTick = 0;
  function hudStep(now) {
    if (now - hudTick < 200) return;
    hudTick = now;
    var total = layers.length;
    elBar.style.width = (total ? (doneCount / total) * 100 : 0) + "%";
    if (phase === "build") {
      var busy = agents.filter(function (a) { return a.job; }).length;
      elStatus.textContent = doneCount.toLocaleString() + " / " + total.toLocaleString() + " layers";
      elAgc.textContent = agents.length + " agents · " + busy + " busy";
      elTour.textContent = tourOn ? "Pause" : "Tour";
    }
  }

  function tourStep(dt) {
    if (!tourOn || phase !== "build") return;
    var threshold = 0.6 * agentCount * 8;
    if (pendingTriggered < threshold) {
      window.scrollBy({ top: 240 * speed * dt, left: 0, behavior: "instant" });
    }
    if (window.scrollY >= document.documentElement.scrollHeight - window.innerHeight - 2) {
      tourOn = false;
      elTour.textContent = "Tour";
    }
  }

  function setTour(on) {
    tourOn = on === undefined ? !tourOn : !!on;
    elTour.textContent = tourOn ? "Pause" : "Tour";
  }

  function setSpeed(s) {
    if ([1, 2, 4].indexOf(s) < 0) return;
    speed = s;
    elSpeed.innerHTML = s + "&times;";
  }

  function cycleSpeed() {
    setSpeed(speed === 1 ? 2 : speed === 2 ? 4 : 1);
  }

  // If nothing is working and nothing is in view, the page is waiting for a
  // scroll that never comes. Start the tour, and if it still stalls, finish.
  var idleSince = 0, autoTourUsed = false;
  function stallCheck(now) {
    var busy = agents.some(function (a) { return a.job; });
    if (busy || pendingTriggered > 0 || phase !== "build") { idleSince = 0; return; }
    if (!idleSince) idleSince = now;
    var idle = now - idleSince;
    if (idle > 900 && !tourOn && !autoTourUsed) { autoTourUsed = true; setTour(true); }
    if (idle > 9000) {
      cancelJobs();
      layers.forEach(function (L) { if (L.state !== "done") finishInstant(L); });
    }
  }

  var lastDoneCheck = false;
  function checkDone(now) {
    if (phase !== "build" || doneCount < layers.length) return;
    phase = "done";
    var secs = ((now - buildStart) / 1000).toFixed(1);
    elStatus.textContent = "Rebuilt " + layers.length.toLocaleString() + " layers in " + secs + "s";
    elBar.parentNode.style.display = "none";
    elAgc.textContent = "";
    elTour.textContent = "Replay";
    tourOn = false;
    lastDoneCheck = true;
    readyResolve();
  }

  function cancelJobs() {
    agents.forEach(function (a) {
      if (a.job) {
        if (a.job.frame) a.job.frame.el.remove();
        a.job = null;
      }
      a.el.classList.remove("sr-on");
      a.caret.style.display = "none";
      setShape(a, "arrow");
    });
  }

  function skip() {
    if (phase === "scan") endScan(performance.now());
    cancelJobs();
    layers.forEach(function (L) { if (L.state !== "done") finishInstant(L); });
    phase = "done";
    elBar.parentNode.style.display = "none";
    elTour.textContent = "Replay";
    elStatus.textContent = "Rebuilt " + layers.length.toLocaleString() + " layers";
    tourOn = false;
    readyResolve();
  }

  function replay() {
    cancelJobs();
    layers.forEach(function (L) {
      L.state = "pending";
      L.triggered = false;
      L.instant = false;
      L.started = false;
      L.rect = null;
      hideLayer(L);
    });
    doneCount = 0;
    tourOn = false;
    tourV = 0;
    autoTourUsed = false;
    idleSince = 0;
    readyPromise = new Promise(function (res) { readyResolve = res; });
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    elBar.parentNode.style.display = "";
    elBar.style.width = "0%";
    elAvs.style.display = "none";
    elAgc.textContent = "";
    elTour.textContent = "Tour";
    ensureScan();
    resetAgentsToEdges();
    scanStart = performance.now();
    phase = "scan";
    lastDoneCheck = false;
    trigDirty = true;
    setStatus("Scanning page…");
    elStatus.textContent = "Scanning page…";
  }

  // ---------- The one rAF loop: reads first, then writes ----------
  var last = performance.now();
  function loop(now) {
    var dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
    last = now;
    scanDt = dt || 0.016;

    // READ phase
    if (phase === "build" || phase === "done") {
      if (trigDirty || now - lastTrig >= 350) triggerScan(now);
      agents.forEach(function (a) {
        if (a.job) {
          var L = a.job.L;
          a.job.live = L.el.isConnected ? L.el.getBoundingClientRect() : null;
        }
      });
    }

    // WRITE phase
    if (phase === "scan") {
      scanStep(now);
    } else {
      applyInstant();
      agents.forEach(function (a) {
        if (!a.job && phase === "build" && pendingTriggered > 0) {
          var L = pickFor(a);
          if (L) startJob(a, L, now);
        }
      });
      agents.forEach(function (a) {
        if (a.job) {
          jobStep(a, dt, now);
          if (a.job) writeAgent(a);
        } else {
          wanderStep(a, dt, now);
          writeAgent(a);
        }
      });
      tourStep(dt);
      stallCheck(now);
      checkDone(now);
    }
    guidesStep(dt, now);
    hudStep(now);
    raf = requestAnimationFrame(loop);
  }

  var raf = 0;

  // ---------- Events ----------
  window.addEventListener("scroll", function () { trigDirty = true; }, { passive: true });
  var userStops = ["wheel", "touchstart"];
  userStops.forEach(function (ev) {
    window.addEventListener(ev, function () { tourOn = false; }, { passive: true });
  });
  window.addEventListener("keydown", function (e) {
    if (e.key === "Escape") { skip(); return; }
    if (["ArrowUp", "ArrowDown", "PageUp", "PageDown", "Home", "End", " "].indexOf(e.key) >= 0) tourOn = false;
  });
  elTour.addEventListener("click", function () {
    if (phase === "done") replay(); else setTour();
  });
  elSpeed.addEventListener("click", cycleSpeed);
  elClose.addEventListener("click", skip);
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("[data-sr-replay]") : null;
    if (t) replay();
  });

  // ---------- Lifecycle ----------
  function waitForPage() {
    var loaded = new Promise(function (res) {
      if (document.readyState === "complete") res();
      else window.addEventListener("load", function () { res(); });
    });
    var fonts = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
    var cap = new Promise(function (res) { setTimeout(res, 1200); });
    // Frameworks often mount after load: wait until the page has real text (max 4s).
    var hasContent = function () {
      return document.body && document.body.innerText && document.body.innerText.trim().length > 40;
    };
    var content = new Promise(function (res) {
      var t0 = performance.now();
      (function poll() {
        if (hasContent() || performance.now() - t0 > 4000) return res();
        setTimeout(poll, 60);
      })();
    });
    return loaded
      .then(function () { return content; })
      .then(function () { return Promise.race([fonts, cap]); })
      .then(function () { return new Promise(function (res) { requestAnimationFrame(function () { requestAnimationFrame(res); }); }); });
  }

  waitForPage().then(function () {
    try {
      collect();
      fillSquare();
      hideAll();
      elStatus.textContent = "Scanning page…";
      elAgc.textContent = "";
      resetAgentsToEdges();
      scanStart = performance.now();
      phase = "scan";
      raf = requestAnimationFrame(loop);
    } catch (err) {
      // Never leave the visitor on a blank screen
      console.warn("[swarm-rebuild] falling back to the page", err);
      layers.forEach(function (L) { finishInstant(L); });
      scanEl.remove();
      root.classList.remove("sr-lock");
      readyResolve();
    }
  });

  window.SwarmRebuild = {
    get ready() { return readyPromise; },
    layers: function () { return layers.length; },
    replay: replay,
    skip: skip,
    setSpeed: setSpeed,
    tour: setTour,
    restore: function () { layers.forEach(restoreText); }
  };
})();
