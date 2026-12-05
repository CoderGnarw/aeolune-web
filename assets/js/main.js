/* Aeolune website - small, dependency-free. */
(function () {
  "use strict";

  var doc = document;
  var root = doc.documentElement;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- header: background once scrolled ---------- */
  var header = doc.querySelector(".site-header");
  function onScroll() {
    if (header) header.classList.toggle("scrolled", window.scrollY > 8);
  }
  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  /* ---------- mobile menu ---------- */
  var toggle = doc.querySelector(".nav-toggle");
  function setMenu(open) {
    root.classList.toggle("nav-open", open);
    if (toggle) toggle.setAttribute("aria-expanded", open ? "true" : "false");
  }
  if (toggle) {
    toggle.addEventListener("click", function () { setMenu(!root.classList.contains("nav-open")); });
    doc.querySelectorAll(".nav-links a").forEach(function (a) {
      a.addEventListener("click", function () { setMenu(false); });
    });
    doc.addEventListener("keydown", function (e) { if (e.key === "Escape") setMenu(false); });
    window.addEventListener("resize", function () { if (window.innerWidth > 820) setMenu(false); });
  }

  /* ---------- language switch: remember an explicit choice ---------- */
  doc.querySelectorAll("[data-lang]").forEach(function (a) {
    a.addEventListener("click", function () {
      try { localStorage.setItem("aeolune-lang", a.getAttribute("data-lang")); } catch (e) {}
    });
  });

  /* ---------- footer year ---------- */
  doc.querySelectorAll("[data-year]").forEach(function (el) { el.textContent = String(new Date().getFullYear()); });

  /* ---------- scroll reveal ---------- */
  var revealEls = doc.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !reduceMotion) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) { en.target.classList.add("in"); io.unobserve(en.target); }
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.08 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- hero: the splash-screen animation ----------
     Same choreography as the app's splash screen:
       0.00 - 0.70 s  the crescent is traced in one pen stroke
       0.50 - 0.76 s  the string is drawn top to bottom
       0.80 s         the string is plucked (the chime of the startup sound)
       0.95 s         the wordmark fades in                                   */
  var logo = doc.querySelector(".hero-logo");
  if (!logo) return;

  var cres = logo.querySelector(".mk-cres");
  var str = logo.querySelector(".mk-str");
  var pen = logo.querySelector(".mk-pen");
  var ghosts = logo.querySelectorAll(".mk-ghost");
  var bloom = logo.querySelector(".bloom");
  var word = doc.querySelector(".hero-word");
  var tag = doc.querySelector(".hero-tag");
  var replay = doc.querySelector(".replay");

  var X = 207.82, TOP = 46, BOT = 210, LEN = BOT - TOP;
  var PLUCK = 0.80, AMP = 8, TAU = 0.42, FREQ = 6.5, LEFT = 0.4;
  var crescentLen = cres.getTotalLength();
  var raf = 0, startTime = 0;

  function clamp01(v) { return v < 0 ? 0 : (v > 1 ? 1 : v); }
  function easeInOutCubic(t) { return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  function stringPath(displacement, fraction) {
    if (Math.abs(displacement) < 0.01) {
      return "M" + X + " " + TOP + "V" + (TOP + LEN * fraction).toFixed(2);
    }
    var d = "M" + X + " " + TOP;
    for (var i = 1; i <= 24; i++) {
      var u = i / 24;
      d += "L" + (X + displacement * Math.sin(Math.PI * u)).toFixed(2) + " " + (TOP + LEN * u).toFixed(2);
    }
    return d;
  }

  function render(t) {
    // crescent: one pen stroke with a bright tip
    var cp = easeInOutCubic(clamp01(t / 0.70));
    cres.style.opacity = cp > 0 ? "1" : "0";
    cres.style.strokeDasharray = (crescentLen * cp).toFixed(2) + " " + (crescentLen + 1).toFixed(2);
    if (cp > 0 && cp < 1) {
      var p = cres.getPointAtLength(crescentLen * cp);
      pen.setAttribute("cx", p.x.toFixed(2));
      pen.setAttribute("cy", p.y.toFixed(2));
      pen.style.opacity = "1";
    } else {
      pen.style.opacity = "0";
    }

    // string: drawn, then plucked
    var sp = easeInOutCubic(clamp01((t - 0.50) / 0.26));
    var since = t - PLUCK;
    var displacement = 0, envelope = 0;
    if (since >= 0) {
      var attack = clamp01(since / 0.035);
      envelope = AMP * attack * Math.exp(-since / TAU);
      displacement = envelope * Math.cos(2 * Math.PI * FREQ * since);
      if (displacement < 0) displacement *= LEFT;   // never swing into the crescent tips
    }
    str.style.opacity = sp > 0 ? "1" : "0";
    str.setAttribute("d", stringPath(displacement, sp));

    // faint ghost of the vibration envelope
    var ga = envelope > 0.3 ? clamp01(envelope / AMP) * 0.35 : 0;
    ghosts[0].setAttribute("d", stringPath(-envelope * LEFT, 1));
    ghosts[1].setAttribute("d", stringPath(envelope, 1));
    ghosts[0].style.opacity = ghosts[1].style.opacity = ga.toFixed(3);

    // bloom on the pluck
    var b = since >= 0 ? clamp01(since / 0.06) * Math.exp(-since / 0.55) : 0;
    bloom.style.opacity = (b * 0.95).toFixed(3);
    bloom.style.transform = "scale(" + (0.85 + 0.25 * (1 - Math.exp(-3 * Math.max(0, since)))).toFixed(3) + ")";

    if (word) word.classList.toggle("in", t >= 0.95);
    if (tag) tag.classList.toggle("in", t >= 1.25);
  }

  function finish() {
    render(4);
    logo.classList.add("done");
    if (replay) replay.disabled = false;
  }

  function frame(now) {
    var t = (now - startTime) / 1000;
    render(t);
    if (t < 3.4) raf = requestAnimationFrame(frame);
    else finish();
  }

  function play(delayMs) {
    cancelAnimationFrame(raf);
    logo.classList.remove("done");
    if (replay) replay.disabled = true;
    render(0);
    startTime = performance.now() + (delayMs || 0);
    raf = requestAnimationFrame(frame);
  }

  if (reduceMotion) finish();
  else play(350);

  // replay with the real startup sound (audio needs a click, so never on page load)
  if (replay) {
    var audio = null;
    replay.addEventListener("click", function () {
      if (!audio) {
        audio = new Audio(replay.getAttribute("data-sound"));
        audio.preload = "auto";
      }
      var started = false;
      function go() { if (!started) { started = true; play(0); } }
      try {
        audio.currentTime = 0;
        audio.addEventListener("playing", go, { once: true });
        var pr = audio.play();
        if (pr && pr.catch) pr.catch(go);
      } catch (e) { go(); }
      setTimeout(go, 700);   // never wait forever for the audio
    });
  }
})();
