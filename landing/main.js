/* Olondjila — landing interactions
   Sem dependências. Sem animações de revelação por scroll (regras Awwwards).
   Funciona a partir de file:// ou de um servidor estático. */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- App links ---------- */
  var APP_PORT = 8081;
  var APP_URL_OVERRIDE = "";
  var appUrl =
    APP_URL_OVERRIDE ||
    "http://" + (window.location.hostname || "localhost") + ":" + APP_PORT;

  document.querySelectorAll("[data-app]").forEach(function (link) {
    link.setAttribute("href", appUrl);
  });

  /* ---------- Header ---------- */
  var header = document.querySelector(".site-header");
  var menuToggle = document.querySelector(".menu-toggle");
  var nav = document.getElementById("menu-principal");

  function onScroll() {
    if (!header) return;
    header.classList.toggle("is-scrolled", window.scrollY > 24);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function closeMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.remove("is-open");
    header.classList.remove("menu-open");
    menuToggle.setAttribute("aria-expanded", "false");
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      header.classList.toggle("menu-open", open);
      menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth > 820) closeMenu();
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById("ano");
  if (year) year.textContent = String(new Date().getFullYear());
})();
