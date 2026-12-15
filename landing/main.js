/* Olondjila — landing interactions
   Sem dependências. Funciona a partir de file:// ou de um servidor estático. */

(function () {
  "use strict";

  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---------- App links ---------- */
  // A app Expo corre por omissão na porta 8081. Ajusta aqui se mudares de porta.
  var APP_PORT = 8081;
  var APP_URL_OVERRIDE = "";
  var appUrl =
    APP_URL_OVERRIDE ||
    "http://" + (window.location.hostname || "localhost") + ":" + APP_PORT;

  document.querySelectorAll("[data-app]").forEach(function (link) {
    link.setAttribute("href", appUrl);
  });

  document.querySelectorAll("[data-app-path]").forEach(function (link) {
    link.setAttribute("href", appUrl + link.getAttribute("data-app-path"));
    link.setAttribute("target", "_blank");
    link.setAttribute("rel", "noreferrer noopener");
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

  /* ---------- Scroll reveal ---------- */
  var revealItems = document.querySelectorAll(".reveal");

  if (!("IntersectionObserver" in window) || reduceMotion) {
    revealItems.forEach(function (item) {
      item.classList.add("is-visible");
    });
  } else {
    var observer = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.1 }
    );

    revealItems.forEach(function (item) {
      observer.observe(item);
    });
  }

  /* ---------- Phone mock: 3 species ---------- */
  var phone = document.querySelector(".phone");
  var phonePhoto = document.querySelector(".phone-photo");
  var phoneImage = document.getElementById("phone-photo");
  var phoneName = document.getElementById("phone-name");
  var phoneSci = document.getElementById("phone-sci");
  var phoneOrder = document.getElementById("phone-order");
  var phoneFamily = document.getElementById("phone-family");
  var phoneNote = document.getElementById("phone-note");

  var phoneSpecies = [
    {
      name: "Turaco de Angola",
      sci: "Tauraco erythrolophus",
      order: "Musophagiformes",
      family: "Musophagidae",
      photo: "assets/species/turaco-de-angola.jpg",
      note: "Endémico do oeste de Angola. A ficha distingue o que está confirmado do que falta."
    },
    {
      name: "Asa-verde-de-colar-branco",
      sci: "Nesocharis ansorgei",
      order: "Passeriformes",
      family: "Estrildidae",
      photo: "assets/species/nesocharis-ansorgei.jpg",
      note: "Uma hipótese entre as 72 espécies do catálogo. Compara o colar e a cor do peito."
    },
    {
      name: "Barbaças-de-barriga-branca",
      sci: "Lybius [leucocephalus] leucogaster",
      order: "Piciformes",
      family: "Lybiidae",
      photo: "assets/species/lybius-leucocephalus-leucogaster.jpg",
      note: "Endémica do sudoeste de Angola. Miombo e orla de floresta, perto do Lubango."
    }
  ];

  if (phone && phoneImage && phoneName && phoneSci && phoneOrder && phoneFamily) {
    var phoneIndex = 0;
    var phoneTimer = null;
    var phonePaused = false;

    function paintPhone(index) {
      var item = phoneSpecies[index];
      phoneImage.src = item.photo;
      phoneImage.alt = item.name;
      phoneName.textContent = item.name;
      phoneSci.textContent = item.sci;
      phoneOrder.textContent = item.order;
      phoneFamily.textContent = item.family;
      if (phoneNote) phoneNote.textContent = item.note;
    }

    function advancePhone() {
      if (phonePaused) return;
      phoneIndex = (phoneIndex + 1) % phoneSpecies.length;

      if (reduceMotion || !phonePhoto) {
        paintPhone(phoneIndex);
        return;
      }

      phonePhoto.classList.add("is-fading");
      window.setTimeout(function () {
        paintPhone(phoneIndex);
        phonePhoto.classList.remove("is-fading");
      }, 220);
    }

    function startPhone() {
      if (reduceMotion || phoneTimer) return;
      phoneTimer = window.setInterval(advancePhone, 4600);
    }

    startPhone();

    phone.addEventListener("pointerenter", function () {
      phonePaused = true;
    });
    phone.addEventListener("pointerleave", function () {
      phonePaused = false;
    });
    phone.addEventListener("focusin", function () {
      phonePaused = true;
    });
    phone.addEventListener("focusout", function () {
      phonePaused = false;
    });

    document.addEventListener("visibilitychange", function () {
      phonePaused = document.hidden;
    });

    // Link the mock to the current species: clicking opens that ficha.
    phone.style.cursor = "pointer";
    phone.setAttribute("role", "link");
    phone.setAttribute("tabindex", "0");
    phone.setAttribute("aria-label", "Abrir a ficha da espécie em destaque na app");
    function openPhoneFicha() {
      var ids = [
        "a7bc951a-a0c9-5443-90a9-9734185404dc",
        "6bb0984e-8974-50bb-b9b0-a93b5f7baa2c",
        "f35e7fc6-d639-50aa-ae4c-aac1e4c09738"
      ];
      window.open(appUrl + "/ficha-ave/" + ids[phoneIndex], "_blank", "noopener");
    }
    phone.addEventListener("click", openPhoneFicha);
    phone.addEventListener("keydown", function (event) {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openPhoneFicha();
      }
    });
  }

  /* ---------- Species filters ---------- */
  var filterButtons = document.querySelectorAll(".chip[data-filter]");
  var speciesCards = document.querySelectorAll(".species-card");
  var speciesStatus = document.getElementById("species-status");

  function applyFilter(filter) {
    var visible = 0;

    speciesCards.forEach(function (card) {
      var cats = (card.getAttribute("data-cats") || "").split(/\s+/);
      var match = filter === "all" || cats.indexOf(filter) !== -1;
      card.classList.toggle("is-hidden", !match);
      if (match) {
        visible += 1;
        card.classList.add("is-visible");
      }
    });

    if (speciesStatus) {
      speciesStatus.textContent =
        visible === 1
          ? "A mostrar 1 espécie."
          : "A mostrar " + visible + " espécies.";
    }
  }

  filterButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      filterButtons.forEach(function (other) {
        other.setAttribute("aria-pressed", "false");
      });
      button.setAttribute("aria-pressed", "true");
      applyFilter(button.getAttribute("data-filter"));
    });
  });

  /* ---------- Glossary ---------- */
  var glossary = {
    subespecie: {
      cat: "Taxonomia",
      term: "Subespécie",
      def: "Uma população geograficamente separada que difere o suficiente para ser nomeada, mas não o suficiente para ser uma espécie distinta. O nome entre parênteses rectos assinala essa incerteza taxonómica."
    },
    flancos: {
      cat: "Anatomia",
      term: "Flancos",
      def: "As laterais do corpo, entre as asas e a barriga. A cor dos flancos é um dos traços mais úteis para separar espécies semelhantes."
    },
    nidificar: {
      cat: "Comportamento",
      term: "Nidificar",
      def: "Construir o ninho e criar a prole. Na ficha, indica onde e em que meses a espécie se reproduz em Angola."
    },
    paradas: {
      cat: "Comportamento",
      term: "Paradas nupciais",
      def: "Exibições de cortejo que precedem a reprodução. Na Pita-africana, acontecem logo à chegada aos locais de nidificação."
    },
    invertebrados: {
      cat: "Alimentação",
      term: "Invertebrados",
      def: "Animais sem coluna vertebral: insetos, aranhas, minhocas ou caracóis. A maioria das aves insetívoras depende deles."
    }
  };

  var termButtons = document.querySelectorAll(".term[data-term]");
  var glossaryCat = document.getElementById("glossary-cat");
  var glossaryTerm = document.getElementById("glossary-term");
  var glossaryDef = document.getElementById("glossary-def");
  var activeTerm = null;

  function resetGlossary() {
    activeTerm = null;
    termButtons.forEach(function (button) {
      button.setAttribute("aria-pressed", "false");
    });
    if (glossaryCat) glossaryCat.textContent = "Glossário de campo";
    if (glossaryTerm) glossaryTerm.textContent = "Toca numa palavra sublinhada";
    if (glossaryDef) {
      glossaryDef.textContent =
        "Cada termo técnico tem uma definição curta, escrita para quem está a começar. O texto principal fica sempre visível.";
    }
  }

  function showTerm(key) {
    var entry = glossary[key];
    if (!entry) return;

    if (activeTerm === key) {
      resetGlossary();
      return;
    }

    activeTerm = key;
    termButtons.forEach(function (button) {
      button.setAttribute(
        "aria-pressed",
        button.getAttribute("data-term") === key ? "true" : "false"
      );
    });

    if (glossaryCat) glossaryCat.textContent = entry.cat;
    if (glossaryTerm) glossaryTerm.textContent = entry.term;
    if (glossaryDef) glossaryDef.textContent = entry.def;
  }

  termButtons.forEach(function (button) {
    button.addEventListener("click", function () {
      showTerm(button.getAttribute("data-term"));
    });
  });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape" && activeTerm) resetGlossary();
  });

  /* ---------- Footer year ---------- */
  var year = document.getElementById("ano");
  if (year) year.textContent = String(new Date().getFullYear());
})();
