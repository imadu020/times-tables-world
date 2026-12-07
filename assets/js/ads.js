/* Times Tables World — ad loader. Adsterra NOT yet wired (registration is in
   the launch chain owed — see CHAIN_OWED.md). Slot structures (Wave 4):
   page-top = leader on every page; home-after-tables = in-content on home;
   table-after-grid = after the table grid on table pages; practice-after =
   BELOW the practice box (never inside or interrupting an active round);
   chart-after = after the printable grids (kept out of the print area and
   hidden by the print stylesheet); page-bottom = 300x250 + Native.
   NO popunder, NO social bar. Empty slots remove themselves — nothing
   shows until real keys are pasted. Family-safe categories only
   (children's education site). */
window.ADS_CONFIG = {
  slots: {
    "page-top": "",
    "home-after-tables": "",
    "table-after-grid": "",
    "practice-after": "",
    "chart-after": "",
    "page-bottom": ""
  }
};
(function () {
  var cfg = window.ADS_CONFIG || { slots: {} };
  function fill(slot) {
    var code = cfg.slots[slot.getAttribute("data-slot")];
    if (!code) return false;
    var label = document.createElement("div");
    label.className = "ad-label";
    label.textContent = "Advertisement";
    slot.appendChild(label);
    var box = document.createElement("div");
    box.innerHTML = code;
    slot.appendChild(box);
    box.querySelectorAll("script").forEach(function (old) {
      var s = document.createElement("script");
      for (var i = 0; i < old.attributes.length; i++) {
        s.setAttribute(old.attributes[i].name, old.attributes[i].value);
      }
      s.textContent = old.textContent;
      old.replaceWith(s);
    });
    slot.classList.add("filled");
    return true;
  }
  function run() {
    document.querySelectorAll(".ad-slot[data-slot]").forEach(function (slot) {
      if (!fill(slot)) {
        setTimeout(function () { slot.remove(); }, 4500);
      }
    });
  }
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", run);
  } else { run(); }
})();
