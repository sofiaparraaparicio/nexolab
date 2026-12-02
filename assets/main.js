// Nexo Lab — interacciones (sin dependencias)
(function () {
  var root = document.documentElement;
  root.classList.remove("no-js");
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
  var $ = function (s, c) { return (c || document).querySelector(s); };
  var $$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };

  /* ---- Header: fondo al hacer scroll, se oculta al bajar ---- */
  var header = $(".site-header"), bar = $(".progress"), lastY = 0, ticking = false;
  function onScroll() {
    var y = window.scrollY, h = document.documentElement.scrollHeight - innerHeight;
    if (bar) bar.style.setProperty("--p", h > 0 ? (y / h).toFixed(4) : 0);
    if (header) {
      header.classList.toggle("scrolled", y > 10);
      var navOpen = $("#nav") && $("#nav").classList.contains("open");
      header.classList.toggle("hide", !navOpen && y > lastY && y > 300);
    }
    lastY = y; ticking = false;
  }
  addEventListener("scroll", function () { if (!ticking) { requestAnimationFrame(onScroll); ticking = true; } }, { passive: true });
  onScroll();

  /* ---- Menú móvil ---- */
  var btn = $(".menu-btn"), nav = $("#nav");
  if (btn && nav) {
    btn.addEventListener("click", function () {
      var open = nav.classList.toggle("open");
      btn.setAttribute("aria-expanded", open ? "true" : "false");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); }
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.classList.contains("open")) { nav.classList.remove("open"); btn.setAttribute("aria-expanded", "false"); btn.focus(); }
    });
  }

  /* ---- Reveal al hacer scroll (con escalonado) ---- */
  $$("[data-stagger]").forEach(function (g) {
    $$(".reveal", g).forEach(function (el, i) { el.style.setProperty("--d", (i * 0.09) + "s"); });
  });
  var io = "IntersectionObserver" in window ? new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
    });
  }, { rootMargin: "0px 0px -10% 0px" }) : null;
  $$(".reveal, .steps, [data-count]").forEach(function (el) { io ? io.observe(el) : el.classList.add("in"); });

  /* ---- Contadores ---- */
  $$("[data-count]").forEach(function (el) {
    var target = parseFloat(el.getAttribute("data-count")), suffix = el.getAttribute("data-suffix") || "";
    if (reduce || !io) { el.textContent = target + suffix; return; }
    var obs = new IntersectionObserver(function (en) {
      if (!en[0].isIntersecting) return; obs.disconnect();
      var t0 = performance.now(), dur = 1200;
      (function tick(t) {
        var k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
        el.textContent = Math.round(target * e) + suffix;
        if (k < 1) requestAnimationFrame(tick);
      })(t0);
    });
    obs.observe(el);
  });

  /* ---- Subtítulos tipo karaoke en el hero ---- */
  var subs = $("#subs"), sw = $(".langswitch");
  if (subs) {
    var data; try { data = JSON.parse(subs.getAttribute("data-lines")); } catch (e) { data = null; }
    if (data) {
      var seq = [];
      data.ES.forEach(function (s, i) { seq.push(["ES", s]); seq.push(["EN", data.EN[i]]); });
      var idx = 0, timers = [];
      var clear = function () { timers.forEach(clearTimeout); timers = []; };
      var later = function (fn, ms) { timers.push(setTimeout(fn, ms)); };
      var show = function (n) {
        clear(); idx = n % seq.length;
        var lang = seq[idx][0], words = seq[idx][1].split(" ");
        if (sw) sw.setAttribute("data-lang", lang);
        subs.setAttribute("lang", lang.toLowerCase());
        subs.innerHTML = words.map(function (w) { return '<span class="w">' + w + "</span>"; }).join(" ");
        var spans = $$(".w", subs);
        if (reduce) { spans.forEach(function (s) { s.classList.add("on"); }); later(function () { show(idx + 1); }, 3500); return; }
        spans.forEach(function (s, i) {
          later(function () {
            spans.forEach(function (x) { x.classList.remove("now"); });
            s.classList.add("on", "now");
          }, 160 + i * 260);
        });
        later(function () { spans.forEach(function (x) { x.classList.remove("now"); }); }, 160 + spans.length * 260 + 200);
        later(function () { spans.forEach(function (x) { x.classList.remove("on"); }); }, 160 + spans.length * 260 + 1500);
        later(function () { show(idx + 1); }, 160 + spans.length * 260 + 1900);
      };
      show(0);
      if (sw) $$("button", sw).forEach(function (b) {
        b.addEventListener("click", function () {
          var want = b.getAttribute("data-l");
          var pair = Math.floor(idx / 2);
          show(pair * 2 + (want === "EN" ? 1 : 0));
        });
      });
    }
  }

  /* ---- Inclinación 3D del hero ---- */
  var stage = $(".stage"), screen = $(".screen");
  if (stage && screen && finePointer && !reduce) {
    stage.addEventListener("pointermove", function (e) {
      var r = stage.getBoundingClientRect();
      var x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
      screen.style.setProperty("--ry", (x * 8).toFixed(2) + "deg");
      screen.style.setProperty("--rx", (-y * 8).toFixed(2) + "deg");
    });
    stage.addEventListener("pointerleave", function () { screen.style.setProperty("--ry", "0deg"); screen.style.setProperty("--rx", "0deg"); });
  }

  /* ---- Foco de luz en las tarjetas ---- */
  if (finePointer) $$(".card").forEach(function (c) {
    c.addEventListener("pointermove", function (e) {
      var r = c.getBoundingClientRect();
      c.style.setProperty("--mx", (e.clientX - r.left) + "px");
      c.style.setProperty("--my", (e.clientY - r.top) + "px");
    });
  });

  /* ---- Botones magnéticos ---- */
  if (finePointer && !reduce) $$("[data-magnetic]").forEach(function (b) {
    b.addEventListener("pointermove", function (e) {
      var r = b.getBoundingClientRect();
      var x = e.clientX - r.left - r.width / 2, y = e.clientY - r.top - r.height / 2;
      b.style.transform = "translate(" + (x * 0.18).toFixed(1) + "px," + (y * 0.28).toFixed(1) + "px)";
    });
    b.addEventListener("pointerleave", function () { b.style.transform = ""; });
  });

  /* ---- SRT: línea activa ---- */
  var srt = $$(".srt-line");
  if (srt.length) {
    var si = 0; srt[0].classList.add("on");
    if (!reduce) setInterval(function () { srt[si].classList.remove("on"); si = (si + 1) % srt.length; srt[si].classList.add("on"); }, 1700);
  }

  /* ---- Traducción con efecto "scramble" ---- */
  var sc = $(".scramble");
  if (sc) {
    var pairs; try { pairs = JSON.parse(sc.getAttribute("data-pairs")); } catch (e) { pairs = []; }
    var srcL = $(".src small", sc), srcT = $(".src span", sc), dstL = $(".dst small", sc), dstT = $(".dst span", sc);
    var chars = "abcdefghijklmnopqrstuvwxyzáéíóúñ!?¿¡", p = 0, flip = false;
    var scramble = function (el, to) {
      if (reduce) { el.textContent = to; return; }
      var frame = 0, total = 26;
      (function step() {
        var out = "";
        for (var i = 0; i < to.length; i++) {
          if (to[i] === " ") { out += " "; continue; }
          out += (i / to.length) < frame / total ? to[i] : chars[(Math.random() * chars.length) | 0];
        }
        el.textContent = out;
        if (frame++ < total) requestAnimationFrame(step); else el.textContent = to;
      })();
    };
    var run = function () {
      if (!pairs.length) return;
      var pr = pairs[p % pairs.length];
      var a = flip ? ["ES", pr[1]] : ["EN", pr[0]], b = flip ? ["EN", pr[0]] : ["ES", pr[1]];
      srcL.textContent = a[0]; srcT.textContent = a[1];
      dstL.textContent = b[0]; scramble(dstT, b[1]);
      flip = !flip; if (!flip) p++;
    };
    run(); setInterval(run, 3200);
  }

  /* ---- Estilos de subtítulo ---- */
  var sd = $(".sd"), sdots = $$(".dots i");
  if (sd) {
    var k = 0;
    setInterval(function () {
      k = (k + 1) % 4;
      sd.className = "sd s" + k;
      sdots.forEach(function (d, i) { d.classList.toggle("on", i === k); });
    }, reduce ? 4000 : 1800);
  }

  /* ---- Año del pie ---- */
  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();
})();
