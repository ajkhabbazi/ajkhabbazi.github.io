// Publications section: at first only the selected papers (selected={true} in papers.bib), with
// a button at the top and the foot of the panel for all of them; filters by kind (journal, conference, ...),
// which show every paper of that kind; and a fade-in. The kind comes from each entry's own
// label, so new papers need no change here.
(function () {
  var page = document.querySelector(".publications--page");
  var bar = document.querySelector(".pub-filters");
  if (!page || !bar) return;

  var items = Array.prototype.slice.call(page.querySelectorAll("ol.bibliography > li"));
  var counts = {};
  items.forEach(function (li) {
    var label = li.querySelector(".pub-kind");
    var kind = label ? label.textContent.trim().toLowerCase() : "";
    li.setAttribute("data-pub-kind", kind);
    counts[kind] = (counts[kind] || 0) + 1;
  });
  var picked = items.filter(function (li) {
    return li.querySelector("[data-pub-selected]");
  });

  var buttons = Array.prototype.slice.call(bar.querySelectorAll(".pub-filter"));
  buttons.forEach(function (button) {
    var kind = button.getAttribute("data-pub-filter");
    var n = kind === "all" ? items.length : counts[kind] || 0;
    if (kind !== "all" && n === 0) {
      button.hidden = true;
      return;
    }
    button.textContent = button.textContent.trim() + " (" + n + ")";
  });

  // Two buttons, one at the top of the panel (after a note on what is showing) and one at the foot
  var toggles = Array.prototype.slice.call(page.querySelectorAll(".pub-toggle"));
  var note = page.querySelector(".pub-toggle-note");
  // Fold to the selected papers only when some, but not all, are selected
  var canFold = toggles.length > 0 && picked.length > 0 && picked.length < items.length;
  var kind = "all";
  var expanded = !canFold;

  function apply() {
    var folded = kind === "all" && !expanded;
    items.forEach(function (li) {
      if (kind !== "all") li.hidden = li.getAttribute("data-pub-kind") !== kind;
      else li.hidden = folded && picked.indexOf(li) < 0;
    });

    // A year stays only while one of its entries is showing.
    page.querySelectorAll("ol.bibliography").forEach(function (list) {
      var any = false;
      Array.prototype.forEach.call(list.children, function (li) {
        if (!li.hidden) any = true;
      });
      list.hidden = !any;
      var heading = list.previousElementSibling;
      if (heading && heading.tagName === "H2") heading.hidden = !any;
    });

    toggles.forEach(function (toggle) {
      toggle.parentNode.hidden = !canFold || kind !== "all";
      toggle.setAttribute("aria-expanded", expanded ? "true" : "false");
      toggle.classList.toggle("pub-toggle--open", expanded);
      toggle.querySelector(".pub-toggle-label").textContent = expanded
        ? "Show selected only"
        : "Show all " + items.length + " publications";
    });
    if (note) note.textContent = expanded ? "All " + items.length + " publications" : "Selected publications";
  }

  bar.addEventListener("click", function (event) {
    var button = event.target.closest(".pub-filter");
    if (!button) return;
    kind = button.getAttribute("data-pub-filter");

    buttons.forEach(function (other) {
      var active = other === button;
      other.classList.toggle("pub-filter--active", active);
      other.setAttribute("aria-pressed", active ? "true" : "false");
    });

    apply();
  });

  if (canFold) {
    toggles.forEach(function (toggle) {
      toggle.addEventListener("click", function () {
        expanded = !expanded;
        apply();
        // Folding up from far down the list would leave the reader below the panel.
        if (!expanded) {
          var box = toggle.getBoundingClientRect();
          if (box.top < 0 || box.bottom > window.innerHeight) toggle.scrollIntoView({ block: "center" });
        }
      });
    });
  }
  apply();

  // Fade entries in as they scroll into view, a short step apart when several arrive together.
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if ("IntersectionObserver" in window && !reduceMotion) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        var step = 0;
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var li = entry.target;
          li.style.transitionDelay = step * 60 + "ms";
          step += 1;
          li.classList.add("is-visible");
          revealObserver.unobserve(li);
          // The delay must not linger, or it would also hold back the hover tint.
          window.setTimeout(function () {
            li.style.transitionDelay = "";
          }, 1200);
        });
      },
      { threshold: 0.05 }
    );
    items.forEach(function (li) {
      li.classList.add("pub-reveal");
      revealObserver.observe(li);
    });
  }
})();
