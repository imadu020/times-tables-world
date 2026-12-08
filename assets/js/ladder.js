/* Times Tables World — adaptive ladder (Beyond-Winners Wave D).
   The ladder is computed entirely from the visitor's own progress store
   (progress.js): four steps of five tables. A step unlocks when every
   table in the previous step meets the site's mastery rule (>=10 correct
   at >=80% accuracy, as defined in progress.js). Because mastery is read
   live from the store, the ladder also demotes: if wrong answers pull a
   table back under 80%, that table becomes the recommendation again and
   its step re-locks the ones above it. New visitors (no answers stored)
   get the honest starting path: tables 1-5.
   Pure core is exported for the node test suite; the DOM layer renders
   [data-ttw-ladder] from window.TT_LADDER_STRINGS. */
(function (global) {
  "use strict";

  var P = null;
  if (typeof module !== "undefined" && module.exports) {
    try { P = require("./progress.js"); } catch (e) { P = null; }
  }
  if (!P) P = global.TTProgress;
  if (!P) return;

  var RANGES = [
    { lo: 1, hi: 5 }, { lo: 6, hi: 10 }, { lo: 11, hi: 15 }, { lo: 16, hi: 20 }
  ];

  function rangeOf(n) {
    for (var i = 0; i < RANGES.length; i++) {
      if (n >= RANGES[i].lo && n <= RANGES[i].hi) return i;
    }
    return -1;
  }

  function rangeMastered(p, idx) {
    var r = RANGES[idx];
    for (var n = r.lo; n <= r.hi; n++) {
      if (!P.isMastered(p.tables[n])) return false;
    }
    return true;
  }

  /* Highest unlocked step: step 0 is always open; step k opens only when
     step k-1 is fully mastered. Falls back down when mastery is lost. */
  function unlockedRange(p) {
    var idx = 0;
    while (idx < RANGES.length - 1 && rangeMastered(p, idx)) idx += 1;
    return idx;
  }

  /* The recommendation: the first table (1 -> 20) not yet mastered. */
  function nextTable(p) {
    for (var n = 1; n <= 20; n++) {
      if (!P.isMastered(p.tables[n])) return n;
    }
    return null;
  }

  function ladderState(p) {
    var t = P.totals(p);
    var nt = nextTable(p);
    var unlocked = unlockedRange(p);
    var ranges = RANGES.map(function (r, i) {
      var status;
      if (rangeMastered(p, i)) status = "mastered";
      else if (nt !== null && i === rangeOf(nt)) status = "current";
      else if (i > unlocked) status = "locked";
      else status = "current";
      return { lo: r.lo, hi: r.hi, status: status };
    });
    return {
      isNew: t.answered === 0,
      allMastered: nt === null,
      nextTable: nt,
      nextRange: nt === null ? null : rangeOf(nt),
      unlocked: unlocked,
      ranges: ranges
    };
  }

  var api = {
    RANGES: RANGES, rangeOf: rangeOf, rangeMastered: rangeMastered,
    unlockedRange: unlockedRange, nextTable: nextTable, ladderState: ladderState
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  global.TTLadder = api;

  /* ------------------------------------------------------------ DOM layer */
  if (typeof document === "undefined") return;
  var S = global.TT_LADDER_STRINGS || null;
  if (!S) return;

  function fmt(tpl, map) {
    return String(tpl || "").replace(/\{(\w+)\}/g, function (m, k) { return map[k] !== undefined ? map[k] : m; });
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function lang() {
    var m = (location.pathname || "").match(/^\/([a-z]{2})\//);
    return m ? m[1] : "en";
  }
  function load() {
    if (typeof global.TTWLoadProgress === "function") return global.TTWLoadProgress();
    return P.emptyProgress();
  }

  function render(el) {
    var st = ladderState(load());
    var L = lang();
    var steps = st.ranges.map(function (r) {
      var label = r.status === "mastered" ? S.mastered : (r.status === "locked" ? S.locked : S.current);
      return '<div class="ladder-step ' + r.status + '">' +
        '<span class="ls-range">' + esc(fmt(S.range_name, { lo: r.lo, hi: r.hi })) + "</span>" +
        '<span class="ls-state">' + esc(label) + "</span></div>";
    }).join("");
    var rec = "";
    if (st.isNew) {
      rec = '<p class="ladder-rec start">' + esc(S.start_path) + "</p>";
    } else if (st.allMastered) {
      rec = '<p class="ladder-rec done">' + esc(S.all_done) + "</p>";
    } else {
      var r = RANGES[st.nextRange];
      rec = '<p class="ladder-next">' + esc(fmt(S.next_table, { n: st.nextTable })) + "</p>" +
        '<p class="ladder-sub">' + esc(fmt(S.next_range, { lo: r.lo, hi: r.hi })) + "</p>" +
        '<p><a class="btn" href="/' + L + "/practice/?t=" + st.nextTable + '">' +
        esc(fmt(S.practise, { n: st.nextTable })) + "</a></p>";
    }
    el.innerHTML =
      "<h2>" + esc(S.heading) + "</h2>" +
      '<p class="lede">' + esc(S.lede) + "</p>" +
      rec +
      '<div class="ladder-steps">' + steps + "</div>";
  }

  function renderAll() {
    document.querySelectorAll("[data-ttw-ladder]").forEach(function (el) { render(el); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", renderAll);
  else renderAll();
  document.addEventListener("ttw-progress-updated", renderAll);
  /* progress.js records answers through TTWRecordAnswer — re-render after it */
  if (typeof global.TTWRecordAnswer === "function") {
    var orig = global.TTWRecordAnswer;
    global.TTWRecordAnswer = function (tables, correct) {
      var r = orig(tables, correct);
      renderAll();
      return r;
    };
  }
})(typeof window !== "undefined" ? window : this);
