/* Olondjila — landing interactions
   Sem dependências. Funciona a partir de file:// ou de um servidor estático. */

(function () {
  "use strict";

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
    header.classList.toggle("is-scrolled", window.scrollY > 16);
  }

  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  function closeMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.remove("is-open");
    menuToggle.setAttribute("aria-expanded", "false");
    menuToggle.setAttribute("aria-label", "Abrir menu");
  }

  function openMenu() {
    if (!nav || !menuToggle) return;
    nav.classList.add("is-open");
    menuToggle.setAttribute("aria-expanded", "true");
    menuToggle.setAttribute("aria-label", "Fechar menu");
  }

  if (menuToggle && nav) {
    menuToggle.addEventListener("click", function () {
      var isOpen = nav.classList.contains("is-open");
      if (isOpen) {
        closeMenu();
      } else {
        openMenu();
      }
    });

    nav.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", closeMenu);
    });

    document.addEventListener("keydown", function (event) {
      if (event.key === "Escape") closeMenu();
    });

    document.addEventListener("click", function (event) {
      if (!nav.classList.contains("is-open")) return;
      if (!header.contains(event.target)) closeMenu();
    });

    window.addEventListener("resize", function () {
      if (window.innerWidth >= 900) closeMenu();
    });
  }

  /* ---------- Footer year ---------- */
  var year = document.getElementById("ano");
  if (year) year.textContent = String(new Date().getFullYear());
})();
