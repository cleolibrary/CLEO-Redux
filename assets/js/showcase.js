/* ------------------------------------------------------------------
   Showcase — supported games rail + scroll rails + YouTube facades

   Game art lives in assets/img/games/art/ (per-game character art) and
   assets/img/games/ (Steam capsules, kept as an alternative source).
   ------------------------------------------------------------------ */

(function () {
  "use strict";

  var ART = "assets/img/games/art/";
  var COVER = "assets/img/games/";
  var DOCS = "https://re.cleo.li/docs/en/";

  /* `art` = character art, `cover` = Steam capsule (fallback / A-B).
     `arch` and `versions` are kept as the supported-builds reference only —
     they are deliberately not rendered on the cards. */
  var GAMES = [
    {
      id: "gta3",
      title: "GTA III",
      art: ART + "gta3-art.jpg",
      cover: COVER + "gta3-300.jpg",
      pos: "center 14%",
      accent: "#e8402a",
      href: DOCS + "installation.html",
    },
    {
      id: "vc",
      title: "GTA Vice City",
      art: ART + "vc-art.jpg",
      cover: COVER + "vc-300.jpg",
      pos: "center 14%",
      accent: "#ff5fa2",
      href: DOCS + "installation.html",
    },
    {
      id: "sa",
      title: "GTA San Andreas",
      art: ART + "sa-art.jpg",
      cover: COVER + "sa-300.jpg",
      pos: "center 12%",
      accent: "#f2a33c",
      href: DOCS + "installation.html",
    },
    {
      id: "gta_iv",
      title: "GTA IV CE",
      art: ART + "iv-art.jpg",
      cover: COVER + "gta_iv-300.jpg",
      pos: "center 14%",
      accent: "#9aa4b8",
      href: DOCS + "installation.html",
    },
    {
      id: "bully",
      title: "Bully SE",
      art: ART + "bully-art.jpg",
      cover: COVER + "bully-300.jpg",
      pos: "center 14%",
      accent: "#f0b429",
      href: DOCS + "installation.html",
    },
    {
      id: "witcher3",
      title: "The Witcher 3",
      art: COVER + "witcher3-300.jpg",
      cover: COVER + "witcher3-300.jpg",
      pos: "center 22%",
      accent: "#c8102e",
      href: "https://github.com/x87/CLEO-Redux-Witcher3",
    },
    {
      id: "trilogy",
      title: "GTA Trilogy DE",
      art: ART + "trilogy-art.jpg",
      cover: COVER + "sa_de-300.jpg",
      pos: "center",
      accent: "#7a5cff",
      href: DOCS + "the-definitive-edition-faq.html",
    },
  ];

  var MORE = {
    title: "and more",
    sub: "",
    href: DOCS + "embedding.html",
  };

  /* ---------------------------------------------------------------- */

  function esc(value) {
    return String(value).replace(/[&<>"']/g, function (ch) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch];
    });
  }

  function params() {
    try {
      return new URLSearchParams(window.location.search);
    } catch (err) {
      return null;
    }
  }

  var query = params();
  var preferCover = query && query.get("art") === "cover";

  function gameCard(game) {
    var src = preferCover ? game.cover : game.art;
    return (
      '<a class="card" href="' +
      esc(game.href) +
      '" style="--accent:' +
      esc(game.accent) +
      ";--art-pos:" +
      esc(game.pos) +
      '" title="' +
      esc(game.title) +
      '">' +
      '<span class="card-media"><img src="' +
      esc(src) +
      '" alt="' +
      esc(game.title) +
      '" loading="lazy" decoding="async"></span>' +
      '<span class="card-caption">' +
      '<span class="card-title">' +
      esc(game.title) +
      "</span>" +
      "</span>" +
      "</a>"
    );
  }

  function moreCard() {
    return (
      '<a class="card card--more" href="' +
      esc(MORE.href) +
      '">' +
      '<span class="card-more-body">' +
      '<span class="card-more-plus" aria-hidden="true">+</span>' +
      '<span class="card-more-title">' +
      esc(MORE.title) +
      "</span>" +
      '<span class="card-more-sub">' +
      esc(MORE.sub) +
      "</span>" +
      "</span>" +
      "</a>"
    );
  }

  function renderGames() {
    var rail = document.querySelector("[data-games]");
    if (!rail) return;
    var html = GAMES.map(gameCard).join("") + moreCard();
    rail.innerHTML = html;
  }

  /* ---------------------------------------------------------------- */
  /* rails                                                             */
  /* ---------------------------------------------------------------- */

  function smooth() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches
      ? "auto"
      : "smooth";
  }

  function initDrag(rail) {
    var dragging = false;
    var moved = false;
    var suppressClick = false;
    var startX = 0;
    var startLeft = 0;

    rail.addEventListener("dragstart", function (e) {
      e.preventDefault();
    });

    rail.addEventListener(
      "click",
      function (e) {
        if (!suppressClick) return;
        suppressClick = false;
        e.preventDefault();
        e.stopPropagation();
      },
      true,
    );

    rail.addEventListener("pointerdown", function (e) {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      dragging = true;
      moved = false;
      startX = e.clientX;
      startLeft = rail.scrollLeft;
      // scroll-snap would fight the finger and jump on release
      rail.style.scrollSnapType = "none";
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onEnd);
      window.addEventListener("pointercancel", onEnd);
      // a release outside the window would otherwise leave the rail stuck
      window.addEventListener("blur", onEnd);
    });

    function onMove(e) {
      if (!dragging) return;
      var dx = e.clientX - startX;
      if (!moved) {
        // a few px of slack keeps plain clicks on cards working
        if (Math.abs(dx) < 4) return;
        moved = true;
        // only now: setting it on pointerdown would make mouseup land on the
        // rail instead of the card and swallow normal clicks
        rail.classList.add("is-dragging");
      }
      rail.scrollLeft = startLeft - dx;
    }

    function onEnd() {
      if (!dragging) return;
      dragging = false;
      rail.classList.remove("is-dragging");
      rail.style.scrollSnapType = "";
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onEnd);
      window.removeEventListener("pointercancel", onEnd);
      window.removeEventListener("blur", onEnd);
      if (!moved) return;
      suppressClick = true;
      // the click that follows this pointerup is dispatched before timers run
      window.setTimeout(function () {
        suppressClick = false;
      }, 0);
    }
  }

  function initRail(block) {
    var rail = block.querySelector(".rail");
    var prev = block.querySelector('[data-dir="prev"]');
    var next = block.querySelector('[data-dir="next"]');
    if (!rail || !prev || !next) return;

    function step() {
      var card = rail.querySelector(".card");
      var gap = 14;
      var width = card ? card.getBoundingClientRect().width + gap : 200;
      return Math.max(width, Math.round(rail.clientWidth * 0.8));
    }

    function update() {
      // scroll-snap can leave a few px of scroll at either end
      var max = rail.scrollWidth - rail.clientWidth;
      prev.disabled = rail.scrollLeft <= 8;
      next.disabled = rail.scrollLeft >= max - 8;
    }

    prev.addEventListener("click", function () {
      rail.scrollBy({ left: -step(), behavior: smooth() });
    });
    next.addEventListener("click", function () {
      rail.scrollBy({ left: step(), behavior: smooth() });
    });
    rail.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();

    initDrag(rail);
  }

  function initRails() {
    var blocks = document.querySelectorAll(".showcase");
    for (var i = 0; i < blocks.length; i++) initRail(blocks[i]);
  }

  /* ---------------------------------------------------------------- */
  /* YouTube facades (thumbnail first, player on click)                */
  /* ---------------------------------------------------------------- */

  window.ytThumbFallback = function (img) {
    var facade = img.closest(".yt-facade");
    var id = facade ? facade.getAttribute("data-video-id") : null;
    if (!id) return;
    var order = ["maxresdefault", "sddefault", "hqdefault"];
    var stepIndex = parseInt(img.getAttribute("data-fb") || "0", 10) + 1;
    if (stepIndex < order.length) {
      img.setAttribute("data-fb", String(stepIndex));
      img.src = "https://i.ytimg.com/vi/" + id + "/" + order[stepIndex] + ".jpg";
    }
  };

  function initFacades() {
    var facades = document.querySelectorAll(".yt-facade");
    for (var i = 0; i < facades.length; i++) {
      facades[i].addEventListener("click", function () {
        var iframe = document.createElement("iframe");
        iframe.src = this.getAttribute("data-embed-src");
        iframe.title = "YouTube video player";
        iframe.setAttribute("frameborder", "0");
        iframe.setAttribute(
          "allow",
          "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share",
        );
        iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
        iframe.setAttribute("allowfullscreen", "");
        this.parentNode.replaceChild(iframe, this);
      });
    }
  }

  /* ---------------------------------------------------------------- */

  function init() {
    renderGames();
    initRails();
    initFacades();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
