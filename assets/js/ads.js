/* Times Tables World — ad loader. Imad ads order 20 Dec 2026: exactly
   ONE Native slot per page, near the tool/result first screen (home:
   below the quick-practice hero; table pages: right after the table;
   practice: below the practice box, never inside an active round;
   chart: between the 12x12 and 20x20 grids, hidden when printing;
   root/about: after the language cards / hero). Privacy and 404 are
   ad-free (no slot, no loader). NO Smartlink, NO popunder, NO social
   bar, no banners.
   Adsterra is NOT yet registered for this site (see CHAIN_OWED.md), so
   the Native key below is EMPTY and no key was invented: the empty
   slot removes itself and nothing shows. When the real Native unit
   exists (family-safe categories only — children's education site),
   paste its invoke code as the "native" value. */
window.ADS_CONFIG = {
  slots: {
    "native": "<script async data-cfasync=\"false\" src=\"https://bauval.org/21/a5df06d5bb42005d3a3f60adbf0c3776\"></script><div id=\"container-a5df06d5bb42005d3a3f60adbf0c3776\"></div>"
  }
};

/* Loader (fleet pattern):
   - The "Advertisement" label appears only when an ad actually fills.
   - A slot whose ad never fills removes itself after 20s (slow mobile
     connections get a fair chance; no blank box is left behind).
   - Empty config (key not yet captured): the slot removes itself at
     once, nothing shows. */
(function () {
  var cfg = window.ADS_CONFIG || { slots: {} };
  function run() {
    var queue = Array.prototype.slice.call(
      document.querySelectorAll(".ad-slot[data-slot]"));
    function filled(el) {
      var ok = false;
      el.querySelectorAll("iframe").forEach(function (f) {
        if (f.offsetHeight > 0) ok = true;
      });
      if (!ok) {
        el.querySelectorAll("[id^='container-']").forEach(function (c) {
          if (c.childElementCount > 0 && c.offsetHeight > 0) ok = true;
        });
      }
      return ok;
    }
    function watch(el, label) {
      var tries = 0;
      var t = setInterval(function () {
        tries++;
        if (filled(el)) {
          el.classList.add("filled");
          label.style.display = "";
          clearInterval(t);
        } else if (tries >= 40) { /* 20s */
          clearInterval(t);
          el.remove();
        }
      }, 500);
    }
    function loadNext() {
      var el = queue.shift();
      if (!el) return;
      var code = cfg.slots[el.getAttribute("data-slot")];
      if (!code) { el.remove(); loadNext(); return; }
      if (getComputedStyle(el).display === "none") { loadNext(); return; }
      var label = document.createElement("div");
      label.className = "ad-label";
      label.textContent = "Advertisement";
      label.style.display = "none";
      var body = document.createElement("div");
      body.className = "ad-body";
      body.innerHTML = code;
      el.appendChild(label);
      el.appendChild(body);
      watch(el, label);
      var scripts = Array.prototype.slice.call(body.querySelectorAll("script"));
      (function runScript() {
        var old = scripts.shift();
        if (!old) { loadNext(); return; }
        var s = document.createElement("script");
        for (var i = 0; i < old.attributes.length; i++) {
          s.setAttribute(old.attributes[i].name, old.attributes[i].value);
        }
        if (old.textContent) s.textContent = old.textContent;
        var advanced = false;
        function advance() { if (!advanced) { advanced = true; runScript(); } }
        if (s.src) {
          s.onload = advance;
          s.onerror = advance;
          setTimeout(advance, 4000); /* never stall the queue */
        }
        old.replaceWith(s);
        if (!s.src) advance();
      })();
    }
    loadNext();
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else { run(); }
})();
