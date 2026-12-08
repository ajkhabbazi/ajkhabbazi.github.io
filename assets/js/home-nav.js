// Home page: the top bar's links scroll to the page's sections, and the link of the section in
// view is underlined. Everything here is an enhancement; the links work without it.
(function () {
  var navbar = document.getElementById("navbar");
  var menu = document.getElementById("navbarNav");
  if (!navbar || !menu) return;

  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var here = window.location;

  function samePage(a) {
    return a.host === here.host && a.pathname === here.pathname;
  }

  // The top-bar links that point into this page: "about" (no hash) and one per section
  var items = [];
  menu.querySelectorAll(".nav-item > a.nav-link[href]").forEach(function (link) {
    if (!samePage(link)) return;
    var id = link.hash.slice(1);
    var section = id ? document.getElementById(id) : null;
    if (id && !section) return;
    // The page sets "(current)" for the about link only; aria-current takes over below.
    var marker = link.querySelector(".sr-only");
    if (marker) marker.parentNode.removeChild(marker);
    items.push({ item: link.parentNode, link: link, section: section });
  });
  if (!items.length) return;

  // The phone menu closes once a link in it is chosen
  function closeMenu() {
    if (menu.classList.contains("show") && window.jQuery) window.jQuery(menu).collapse("hide");
  }

  // Top-bar links into this page glide to their section (the home mark and "about" to the top)
  // instead of jumping or reloading. The page has no smooth scrolling in its styles, so a link
  // from elsewhere (/#publications) lands on its section at once.
  navbar.querySelectorAll("a[href]").forEach(function (a) {
    if (!samePage(a)) return;
    var id = a.hash.slice(1);
    var target = id ? document.getElementById(id) : null;
    if (id && !target) return;
    a.addEventListener("click", function (event) {
      if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
      event.preventDefault();
      closeMenu();
      var behavior = reduceMotion ? "auto" : "smooth";
      if (target) target.scrollIntoView({ behavior: behavior, block: "start" });
      else window.scrollTo({ top: 0, behavior: behavior });
      var url = here.pathname + (id ? "#" + id : "");
      if (url !== here.pathname + here.hash && window.history && window.history.pushState) {
        window.history.pushState(null, "", url);
      }
    });
  });

  // A section counts as in view once its top passes a line a little below the top bar (a third
  // of the way down a short window, at most 200 px down a tall one)
  var current = null;
  function update() {
    var line = navbar.offsetHeight + Math.min(window.innerHeight / 3, 200);
    var active = items[0];
    items.forEach(function (one) {
      if (one.section && one.section.getBoundingClientRect().top <= line) active = one;
    });
    var root = document.documentElement;
    if (window.innerHeight + window.pageYOffset >= root.scrollHeight - 2) {
      active = items[items.length - 1];
    }
    if (active === current) return;
    current = active;
    items.forEach(function (one) {
      var on = one === active;
      one.item.classList.toggle("active", on);
      if (on) one.link.setAttribute("aria-current", "location");
      else one.link.removeAttribute("aria-current");
    });
  }

  var queued = false;
  function queue() {
    if (queued) return;
    queued = true;
    window.requestAnimationFrame(function () {
      queued = false;
      update();
    });
  }
  window.addEventListener("scroll", queue, { passive: true });
  window.addEventListener("resize", queue);
  update();

  // Opened at a section (/#publications), the page lands there again once images and fonts have
  // loaded and moved things, unless the reader has started scrolling.
  var moved = false;
  ["wheel", "touchstart", "keydown", "mousedown"].forEach(function (type) {
    window.addEventListener(
      type,
      function () {
        moved = true;
      },
      { once: true, passive: true }
    );
  });
  window.addEventListener("load", function () {
    var id = here.hash.slice(1);
    var target = id ? document.getElementById(id) : null;
    if (moved || !target || !target.classList.contains("home-section")) return;
    var root = document.documentElement;
    var smooth = root.style.scrollBehavior;
    root.style.scrollBehavior = "auto";
    target.scrollIntoView({ block: "start" });
    root.style.scrollBehavior = smooth;
    update();
  });
})();
