// Portfolio interactions: entrance sequence, scroll effects, copy buttons,
// and the hero traffic scene where the detector (or the visitor) flags flows.

(function () {
  "use strict";

  var root = document.documentElement;
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  function $(sel, ctx) { return (ctx || document).querySelector(sel); }
  function $all(sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // Footer year
  var yearEl = $("#year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  // ---------- Entrance sequence ----------
  function markLoaded() { root.classList.add("is-loaded"); }
  if (reduceMotion) {
    markLoaded();
  } else if (document.fonts && document.fonts.ready) {
    var done = false;
    var go = function () { if (!done) { done = true; requestAnimationFrame(markLoaded); } };
    document.fonts.ready.then(go);
    setTimeout(go, 1200); // do not wait on slow font loads
  } else {
    markLoaded();
  }

  // ---------- Rotating role that decodes like a cipher ----------
  var roleEl = $(".roles-word");
  if (roleEl && !reduceMotion) {
    var roles = roleEl.getAttribute("data-roles").split("|");
    var glyphs = "01<>/{}[]#%&*+=?";
    var roleIndex = 0;

    var decodeTo = function (target) {
      var frame = 0;
      var total = 18;
      var timer = setInterval(function () {
        frame++;
        var settled = Math.floor((frame / total) * target.length);
        var html = "";
        for (var i = 0; i < target.length; i++) {
          var ch = target.charAt(i);
          if (i < settled || ch === " ") {
            html += ch === "&" ? "&amp;" : ch;
          } else {
            var g = glyphs.charAt(Math.floor(Math.random() * glyphs.length));
            html += '<span class="glyph">' + g.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;") + "</span>";
          }
        }
        roleEl.innerHTML = html;
        if (frame >= total) { clearInterval(timer); roleEl.textContent = target; }
      }, 40);
    };

    setTimeout(function () {
      setInterval(function () {
        if (document.hidden) return;
        roleIndex = (roleIndex + 1) % roles.length;
        decodeTo(roles[roleIndex]);
      }, 3200);
    }, 1400);
  }

  // ---------- Mobile menu ----------
  var toggle = $(".nav-toggle");
  var links = $("#nav-links");
  if (toggle && links) {
    var closeMenu = function () {
      links.classList.remove("is-open");
      toggle.setAttribute("aria-expanded", "false");
      toggle.textContent = "Menu";
    };
    toggle.addEventListener("click", function () {
      var open = links.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.textContent = open ? "Close" : "Menu";
    });
    links.addEventListener("click", function (e) {
      if (e.target.tagName === "A") closeMenu();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && links.classList.contains("is-open")) { closeMenu(); toggle.focus(); }
    });
  }

  // ---------- Active nav link ----------
  var navAnchors = $all(".nav-links a[href^='#']");
  var navSections = navAnchors.map(function (a) { return $(a.getAttribute("href")); }).filter(Boolean);
  if ("IntersectionObserver" in window && navSections.length) {
    var spy = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var id = "#" + entry.target.id;
        navAnchors.forEach(function (a) { a.classList.toggle("is-active", a.getAttribute("href") === id); });
      });
    }, { rootMargin: "-45% 0px -50% 0px" });
    navSections.forEach(function (s) { spy.observe(s); });
  }

  // ---------- Scroll: progress bar, header hide, timeline fill ----------
  var progressBar = $(".scroll-progress");
  var header = $(".site-header");
  var timeline = $(".timeline");
  var roleItems = $all(".role");
  var lastY = window.scrollY;
  var ticking = false;

  function onScroll() {
    var y = window.scrollY;
    var max = root.scrollHeight - window.innerHeight;
    if (progressBar) progressBar.style.setProperty("--progress", max > 0 ? (y / max).toFixed(4) : 0);

    if (header && !(links && links.classList.contains("is-open"))) {
      var goingDown = y > lastY + 4;
      var goingUp = y < lastY - 4;
      if (goingDown && y > 400) header.classList.add("is-hidden");
      else if (goingUp || y < 200) header.classList.remove("is-hidden");
    }
    lastY = y;

    if (timeline) {
      var r = timeline.getBoundingClientRect();
      var mark = window.innerHeight * 0.6;
      var fill = clamp((mark - r.top) / r.height, 0, 1);
      timeline.style.setProperty("--fill", fill.toFixed(4));
      roleItems.forEach(function (li) {
        li.classList.toggle("is-reached", li.getBoundingClientRect().top + 10 < mark);
      });
    }
    ticking = false;
  }
  window.addEventListener("scroll", function () {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();

  // Keyboard users should always see the header
  if (header) header.addEventListener("focusin", function () { header.classList.remove("is-hidden"); });

  // ---------- Scroll reveal with a short stagger ----------
  if (!reduceMotion && "IntersectionObserver" in window) {
    var groups = [
      ".section-head",
      ".about-body > *",
      ".about-photo",
      ".role",
      ".focus, .paper",
      ".skill-group",
      ".degree",
      ".cert-row",
      ".contact-inner > *"
    ];
    var revealer = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          revealer.unobserve(entry.target);
        }
      });
    }, { rootMargin: "0px 0px -8% 0px" });

    groups.forEach(function (sel) {
      $all(sel).forEach(function (el, i) {
        // only hide things that are below the fold right now
        if (el.getBoundingClientRect().top < window.innerHeight * 0.9) return;
        el.classList.add("reveal");
        el.style.setProperty("--delay", ((i % 6) * 0.07).toFixed(2) + "s");
        revealer.observe(el);
      });
    });
  }

  // ---------- Count up ----------
  var counters = $all(".count-up");
  if (counters.length && !reduceMotion && "IntersectionObserver" in window) {
    var counterObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        counterObs.unobserve(el);
        var target = parseInt(el.getAttribute("data-target"), 10) || 0;
        var t0 = performance.now();
        var dur = 900;
        var tick = function (now) {
          var p = clamp((now - t0) / dur, 0, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          el.textContent = String(Math.round(target * eased));
          if (p < 1) requestAnimationFrame(tick);
        };
        el.textContent = "0";
        requestAnimationFrame(tick);
      });
    }, { threshold: 0.6 });
    counters.forEach(function (c) { counterObs.observe(c); });
  }

  // ---------- Spotlight on cards ----------
  if (finePointer) {
    $all(".skill-group, .degree").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (e.clientX - r.left) + "px");
        card.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  }

  // ---------- Magnetic buttons ----------
  if (finePointer && !reduceMotion) {
    $all(".magnetic, .nav-cta").forEach(function (btn) {
      btn.addEventListener("pointermove", function (e) {
        var r = btn.getBoundingClientRect();
        var dx = (e.clientX - (r.left + r.width / 2)) * 0.25;
        var dy = (e.clientY - (r.top + r.height / 2)) * 0.35;
        btn.style.transform = "translate(" + dx.toFixed(1) + "px, " + dy.toFixed(1) + "px)";
      });
      btn.addEventListener("pointerleave", function () { btn.style.transform = ""; });
    });
  }

  // ---------- Copy buttons and toast ----------
  var toast = $(".toast");
  var toastTimer;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("is-shown");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toast.classList.remove("is-shown"); }, 2200);
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (resolve, reject) {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand("copy") ? resolve() : reject(); } catch (err) { reject(err); }
      document.body.removeChild(ta);
    });
  }
  $all(".copy-btn").forEach(function (btn) {
    var label = btn.textContent;
    btn.addEventListener("click", function () {
      copyText(btn.getAttribute("data-copy")).then(function () {
        btn.textContent = "Copied";
        btn.classList.add("is-done");
        showToast(label === "Copy email" ? "Email address copied" : "Citation copied");
        setTimeout(function () { btn.textContent = label; btn.classList.remove("is-done"); }, 1800);
      }, function () {
        showToast("Copy did not work. Select the text and copy it instead.");
      });
    });
  });

  // ---------- Hero traffic scene ----------
  var canvas = $(".hero-flows");
  var hero = $(".hero");
  if (!canvas || !canvas.getContext || !hero) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var hint = $(".legend-hint");
  if (hint && !finePointer) hint.textContent = "Tap the traffic to flag a flow yourself";
  var countInspected = $("[data-count='inspected']");
  var countFlagged = $("[data-count='flagged']");
  var inspected = 0;
  var flaggedTotal = 0;

  var FLOW = "127, 167, 201";
  var SIGNAL = "226, 162, 15";
  var width = 0, height = 0, dpr = 1, lineX = 0;
  var flows = [];
  var pulses = [];
  var pointer = { x: -999, y: -999, active: false };
  var running = false;
  var last = 0;

  function rand(min, max) { return min + Math.random() * (max - min); }

  function makeFlow(startAnywhere) {
    var len = rand(30, 140);
    return {
      x: startAnywhere ? rand(-len, width) : rand(-width * 0.4, -len),
      y: Math.round(rand(height * 0.06, height * 0.94)),
      len: len,
      speed: rand(40, 120),
      weight: Math.random() < 0.15 ? 2 : 1,
      anomalous: Math.random() < 0.09,
      counted: false,
      flagged: false,
      byVisitor: false,
      life: 1
    };
  }

  function updateCounts() {
    if (countInspected) countInspected.textContent = inspected.toLocaleString("en-US");
    if (countFlagged) countFlagged.textContent = flaggedTotal.toLocaleString("en-US");
  }

  function resize() {
    var rect = canvas.getBoundingClientRect();
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = rect.width;
    height = rect.height;
    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    lineX = width < 720 ? width * 0.78 : width * 0.66;
    var count = Math.round(clamp((width * height) / 16000, 24, 70));
    flows = [];
    for (var i = 0; i < count; i++) flows.push(makeFlow(true));
  }

  function flag(f, byVisitor) {
    f.flagged = true;
    f.byVisitor = byVisitor;
    f.life = 1;
    flaggedTotal++;
    pulses.push({ x: f.x + f.len, y: f.y, r: 4, a: 0.8 });
    updateCounts();
  }

  // Flows are dimmer on the left, where the text sits.
  function baseAlpha(x) { return 0.12 + 0.38 * clamp(x / width, 0, 1); }

  function draw() {
    ctx.clearRect(0, 0, width, height);

    // Inspection line
    var grad = ctx.createLinearGradient(0, 0, 0, height);
    grad.addColorStop(0, "rgba(" + FLOW + ", 0)");
    grad.addColorStop(0.5, "rgba(" + FLOW + ", 0.3)");
    grad.addColorStop(1, "rgba(" + FLOW + ", 0)");
    ctx.fillStyle = grad;
    ctx.fillRect(lineX, 0, 1, height);

    // Pointer lens
    if (pointer.active) {
      var lens = ctx.createRadialGradient(pointer.x, pointer.y, 0, pointer.x, pointer.y, 120);
      lens.addColorStop(0, "rgba(" + FLOW + ", 0.10)");
      lens.addColorStop(1, "rgba(" + FLOW + ", 0)");
      ctx.fillStyle = lens;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, 120, 0, Math.PI * 2);
      ctx.fill();
    }

    for (var i = 0; i < flows.length; i++) {
      var f = flows[i];
      var head = f.x + f.len;
      if (f.flagged) {
        ctx.shadowColor = "rgba(" + SIGNAL + ", " + (0.8 * f.life) + ")";
        ctx.shadowBlur = 10;
        ctx.strokeStyle = "rgba(" + SIGNAL + ", " + f.life + ")";
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.lineTo(head, f.y);
        ctx.stroke();
        ctx.lineWidth = 1;
        ctx.strokeStyle = "rgba(" + SIGNAL + ", " + (0.75 * f.life) + ")";
        ctx.shadowBlur = 0;
        ctx.strokeRect(f.x - 6, f.y - 7, f.len + 12, 14);
      } else {
        var alpha = baseAlpha(head);
        if (pointer.active) {
          var dx = clamp(pointer.x, f.x, head) - pointer.x;
          var dy = f.y - pointer.y;
          var d = Math.sqrt(dx * dx + dy * dy);
          if (d < 120) alpha = Math.max(alpha, 0.85 * (1 - d / 120));
        }
        ctx.strokeStyle = "rgba(" + FLOW + ", " + alpha + ")";
        ctx.lineWidth = f.weight;
        ctx.beginPath();
        ctx.moveTo(f.x, f.y);
        ctx.lineTo(head, f.y);
        ctx.stroke();
      }
    }

    // Rings where a flow was flagged
    for (var j = 0; j < pulses.length; j++) {
      var p = pulses[j];
      ctx.strokeStyle = "rgba(" + SIGNAL + ", " + p.a + ")";
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  function step(dt) {
    for (var i = 0; i < flows.length; i++) {
      var f = flows[i];
      if (f.flagged) {
        f.life -= dt * (f.byVisitor ? 0.5 : 0.35);
        if (f.life <= 0) flows[i] = makeFlow(false);
        continue;
      }
      f.x += f.speed * dt;
      if (!f.counted && f.x + f.len >= lineX) {
        f.counted = true;
        inspected++;
        if (f.anomalous) {
          f.x = lineX + 4 - f.len;
          flag(f, false);
          continue;
        }
        updateCounts();
      }
      if (f.x > width) flows[i] = makeFlow(false);
    }
    for (var j = pulses.length - 1; j >= 0; j--) {
      pulses[j].r += dt * 60;
      pulses[j].a -= dt * 0.9;
      if (pulses[j].a <= 0) pulses.splice(j, 1);
    }
  }

  function frame(now) {
    if (!running) return;
    var dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    step(dt);
    draw();
    requestAnimationFrame(frame);
  }

  function start() {
    if (running || reduceMotion) return;
    running = true;
    last = performance.now();
    requestAnimationFrame(frame);
  }
  function stop() { running = false; }

  function localPoint(e) {
    var r = canvas.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  }

  hero.addEventListener("pointermove", function (e) {
    if (e.pointerType !== "mouse") return;
    var p = localPoint(e);
    pointer.x = p.x; pointer.y = p.y; pointer.active = true;
    if (reduceMotion) draw();
  });
  hero.addEventListener("pointerleave", function () {
    pointer.active = false;
    if (reduceMotion) draw();
  });

  // Click or tap on the traffic flags the nearest moving flow
  hero.addEventListener("click", function (e) {
    if (e.target.closest("a, button")) return;
    var p = localPoint(e);
    var best = null, bestD = 60;
    for (var i = 0; i < flows.length; i++) {
      var f = flows[i];
      if (f.flagged) continue;
      var dx = clamp(p.x, f.x, f.x + f.len) - p.x;
      var dy = f.y - p.y;
      var d = Math.sqrt(dx * dx + dy * dy);
      if (d < bestD) { bestD = d; best = f; }
    }
    if (best) {
      if (!best.counted) { best.counted = true; inspected++; }
      flag(best, true);
    } else {
      pulses.push({ x: p.x, y: p.y, r: 3, a: 0.4 });
    }
    if (reduceMotion) draw();
  });

  resize();
  if (reduceMotion) {
    // One still frame with a few flows already flagged
    flows.forEach(function (f) {
      if (f.x + f.len > lineX) { f.counted = true; inspected++; }
      if (f.anomalous) { f.counted = true; f.x = lineX + 4 - f.len; f.flagged = true; flaggedTotal++; }
    });
    updateCounts();
  }
  draw();

  var resizeTimer;
  window.addEventListener("resize", function () {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(function () { resize(); draw(); }, 150);
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver(function (entries) {
      entries.forEach(function (e) { if (e.isIntersecting) start(); else stop(); });
    }).observe(canvas);
  } else {
    start();
  }
  document.addEventListener("visibilitychange", function () {
    if (document.hidden) stop(); else start();
  });
})();
