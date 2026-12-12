/* =========================================================
   Yashitha Murugan - Portfolio
   Vanilla JavaScript: nav, typing effect, scroll reveal,
   active link highlighting and scroll progress.
   ========================================================= */
(function () {
  "use strict";

  // Enables reveal animations only when JS is running
  document.documentElement.classList.add("js");

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  document.addEventListener("DOMContentLoaded", function () {
    initNav();
    initTyped();
    initReveal();
    initScrollEffects();
    initMisc();
    initLightbox();
    initGlimpse();
  });

  /* ---------- "See my work" quick glimpse ---------- */
  function initGlimpse() {
    var dlg = document.getElementById("glimpse");
    var openBtn = document.getElementById("seeWork");
    if (!openBtn) return;

    // No <dialog> support: fall back to jumping straight to the projects
    if (!dlg || typeof dlg.showModal !== "function") {
      openBtn.addEventListener("click", function () {
        var p = document.getElementById("projects");
        if (p) p.scrollIntoView();
      });
      return;
    }

    // Scatter the sparkles once
    var spark = dlg.querySelector(".glimpse-sparkles");
    if (spark && !reduceMotion) {
      for (var n = 0; n < 24; n++) {
        var s = document.createElement("i");
        s.style.left = Math.random() * 100 + "%";
        s.style.top = Math.random() * 100 + "%";
        s.style.animationDelay = (Math.random() * 3).toFixed(2) + "s";
        s.style.animationDuration = (2.4 + Math.random() * 2).toFixed(2) + "s";
        spark.appendChild(s);
      }
    }

    openBtn.addEventListener("click", function () { dlg.showModal(); });
    document.getElementById("glimpseClose").addEventListener("click", function () { dlg.close(); });
    // Click on the dark area closes it
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });
    // "To know more, scroll down": close and let the link scroll to Projects
    document.getElementById("glimpseMore").addEventListener("click", function () { dlg.close(); });
    dlg.addEventListener("close", function () { openBtn.focus({ preventScroll: true }); });
  }

  /* ---------- Mobile navigation ---------- */
  function initNav() {
    var toggle = document.getElementById("navToggle");
    var menu = document.getElementById("navMenu");
    if (!toggle || !menu) return;

    function setOpen(open) {
      menu.classList.toggle("open", open);
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    }

    toggle.addEventListener("click", function () {
      setOpen(toggle.getAttribute("aria-expanded") !== "true");
    });

    // Close after choosing a link
    menu.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });

    // Close on Escape
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && menu.classList.contains("open")) {
        setOpen(false);
        toggle.focus();
      }
    });

    // Reset when resizing to desktop
    window.addEventListener("resize", function () {
      if (window.innerWidth > 860) setOpen(false);
    });
  }

  /* ---------- Rotating typed text ---------- */
  function initTyped() {
    var el = document.getElementById("typed");
    if (!el) return;

    var words;
    try { words = JSON.parse(el.getAttribute("data-words")); } catch (err) { return; }
    if (!Array.isArray(words) || !words.length) return;

    // Respect reduced-motion: simply show the first word
    if (reduceMotion) { el.textContent = words[0]; return; }

    var w = 0, i = 0, deleting = false;

    function tick() {
      var word = words[w];
      i += deleting ? -1 : 1;
      el.textContent = word.slice(0, i);

      var delay = deleting ? 40 : 85;
      if (!deleting && i === word.length) { deleting = true; delay = 1700; }
      else if (deleting && i === 0) { deleting = false; w = (w + 1) % words.length; delay = 350; }
      setTimeout(tick, delay);
    }

    el.textContent = "";
    setTimeout(tick, 600);
  }

  /* ---------- Scroll reveal ---------- */
  function initReveal() {
    var items = document.querySelectorAll(".reveal");
    if (!items.length) return;

    // Small stagger for siblings inside the same grid
    items.forEach(function (el) {
      var parent = el.parentElement;
      if (!parent) return;
      var siblings = Array.prototype.filter.call(parent.children, function (c) { return c.classList.contains("reveal"); });
      var idx = siblings.indexOf(el);
      if (idx > 0) el.style.setProperty("--d", Math.min(idx, 5) * 80 + "ms");
    });

    if (!("IntersectionObserver" in window) || reduceMotion) {
      items.forEach(function (el) { el.classList.add("in"); });
      return;
    }

    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });

    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- Header state, progress bar, active link ---------- */
  function initScrollEffects() {
    var header = document.getElementById("header");
    var bar = document.getElementById("progress");
    var links = Array.prototype.slice.call(document.querySelectorAll(".nav-link"));
    var sections = links
      .map(function (a) { return document.querySelector(a.getAttribute("href")); })
      .filter(Boolean);

    var ticking = false;

    function update() {
      var y = window.scrollY || window.pageYOffset;
      var max = document.documentElement.scrollHeight - window.innerHeight;

      if (header) header.classList.toggle("scrolled", y > 24);
      if (bar && max > 0) bar.style.transform = "scaleX(" + Math.min(y / max, 1) + ")";

      // Active section = last one whose top is above the viewport's upper third
      var current = null;
      var line = y + window.innerHeight * 0.33;
      sections.forEach(function (s) { if (s.offsetTop <= line) current = s; });

      links.forEach(function (a) {
        var on = current && a.getAttribute("href") === "#" + current.id;
        a.classList.toggle("active", !!on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
      ticking = false;
    }

    window.addEventListener("scroll", function () {
      if (!ticking) { window.requestAnimationFrame(update); ticking = true; }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  /* ---------- Screenshot lightbox ---------- */
  function initLightbox() {
    var dlg = document.getElementById("lightbox");
    var all = Array.prototype.slice.call(document.querySelectorAll("[data-lightbox]"));
    var triggers = all; // the active group while the viewer is open
    if (!dlg || !all.length || typeof dlg.showModal !== "function") return;

    var img = document.getElementById("lbImg");
    var cap = document.getElementById("lbCap");
    var current = 0;
    var opener = null;

    function show(i) {
      current = (i + triggers.length) % triggers.length;
      var t = triggers[current];
      img.src = t.getAttribute("data-full");
      img.alt = (t.querySelector("img") || {}).alt || "";
      cap.textContent = t.getAttribute("data-caption") + "  (" + (current + 1) + " of " + triggers.length + ")";
    }

    all.forEach(function (t) {
      t.addEventListener("click", function () {
        opener = t;
        var g = t.getAttribute("data-group");
        triggers = all.filter(function (x) { return x.getAttribute("data-group") === g; });
        show(triggers.indexOf(t));
        dlg.showModal();
      });
    });

    document.getElementById("lbClose").addEventListener("click", function () { dlg.close(); });
    document.getElementById("lbPrev").addEventListener("click", function () { show(current - 1); });
    document.getElementById("lbNext").addEventListener("click", function () { show(current + 1); });

    // Click on the dark area closes the viewer
    dlg.addEventListener("click", function (e) { if (e.target === dlg) dlg.close(); });

    dlg.addEventListener("keydown", function (e) {
      if (e.key === "ArrowLeft") show(current - 1);
      if (e.key === "ArrowRight") show(current + 1);
    });

    dlg.addEventListener("close", function () {
      img.removeAttribute("src");
      if (opener) opener.focus();
    });
  }

  /* ---------- Small helpers ---------- */
  function initMisc() {
    // Footer year
    var year = document.getElementById("year");
    if (year) year.textContent = new Date().getFullYear();

    // Keep the Education CGPA in sync with the About CGPA.
    // To change your CGPA, edit the value in the About section (id="cgpa") only.
    var cgpa = document.getElementById("cgpa");
    var mirrors = document.querySelectorAll("[data-cgpa-mirror]");
    if (cgpa) mirrors.forEach(function (m) { m.textContent = cgpa.textContent.trim(); });
  }
})();
