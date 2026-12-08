/* Times Tables World — per-language progress, saved on this device only.
   Pure core (emptyProgress / recordAnswer / markDay / isMastered /
   masteredCount) is exported for the node test suite; the DOM layer renders
   the "my progress" view ([data-ttw-progress]) and compact summaries
   ([data-ttw-progress-summary]) from window.TT_PROGRESS_STRINGS.
   Mastery rule: a table is mastered at >=10 correct answers AND >=80%
   accuracy, using only scores recorded by the practice engine itself. */
(function (global) {
  "use strict";

  var TABLES = [];
  for (var i = 1; i <= 20; i++) TABLES.push(i);
  var MIN_CORRECT = 10, MIN_ACCURACY = 0.8;

  function emptyProgress() {
    var p = { tables: {}, lastDay: null, dayStreak: 0, bestDayStreak: 0, daysTotal: 0 };
    TABLES.forEach(function (n) { p.tables[n] = { answered: 0, correct: 0 }; });
    return p;
  }

  function isMastered(entry) {
    if (!entry || entry.answered === 0) return false;
    return entry.correct >= MIN_CORRECT && (entry.correct / entry.answered) >= MIN_ACCURACY;
  }

  function masteredCount(p) {
    var c = 0;
    TABLES.forEach(function (n) { if (isMastered(p.tables[n])) c++; });
    return c;
  }

  function totals(p) {
    var a = 0, c = 0;
    TABLES.forEach(function (n) { var e = p.tables[n] || { answered: 0, correct: 0 }; a += e.answered; c += e.correct; });
    return { answered: a, correct: c };
  }

  function dayBefore(dayStr) {
    var d = new Date(dayStr + "T12:00:00");
    d.setDate(d.getDate() - 1);
    return d.toISOString().slice(0, 10);
  }

  /* Record one practice day (YYYY-MM-DD). Same day again = no change;
     yesterday = streak grows; anything older = streak restarts at 1. */
  function markDay(p, dayStr) {
    if (!dayStr || p.lastDay === dayStr) return p;
    if (p.lastDay === dayBefore(dayStr)) p.dayStreak += 1;
    else p.dayStreak = 1;
    if (p.dayStreak > p.bestDayStreak) p.bestDayStreak = p.dayStreak;
    p.lastDay = dayStr;
    p.daysTotal += 1;
    return p;
  }

  /* tables: array of table numbers this question exercised (drill: the one
     table; mixed/speed/reverse: both factors). dayStr: YYYY-MM-DD. */
  function recordAnswer(p, tables, correct, dayStr) {
    var seen = {};
    (tables || []).forEach(function (n) {
      if (n < 1 || n > 20 || seen[n]) return;
      seen[n] = true;
      if (!p.tables[n]) p.tables[n] = { answered: 0, correct: 0 };
      p.tables[n].answered += 1;
      if (correct) p.tables[n].correct += 1;
    });
    if (dayStr) markDay(p, dayStr);
    return p;
  }

  /* Parent report data: every value is read straight from the progress
     store — nothing is recomputed differently or invented. */
  function reportData(p) {
    var t = totals(p);
    var perTable = TABLES.map(function (n) {
      var e = p.tables[n] || { answered: 0, correct: 0 };
      return { n: n, answered: e.answered, correct: e.correct, mastered: isMastered(e) };
    });
    return {
      perTable: perTable,
      masteredList: perTable.filter(function (r) { return r.mastered; }).map(function (r) { return r.n; }),
      masteredCount: masteredCount(p),
      answered: t.answered, correct: t.correct,
      dayStreak: p.dayStreak, bestDayStreak: p.bestDayStreak, daysTotal: p.daysTotal
    };
  }

  var api = {
    TABLES: TABLES, MIN_CORRECT: MIN_CORRECT, MIN_ACCURACY: MIN_ACCURACY,
    emptyProgress: emptyProgress, isMastered: isMastered,
    masteredCount: masteredCount, totals: totals,
    markDay: markDay, recordAnswer: recordAnswer, reportData: reportData
  };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  global.TTProgress = api;

  /* ------------------------------------------------------------ DOM layer */
  if (typeof document === "undefined") return;
  var S = global.TT_PROGRESS_STRINGS || null;

  function lang() {
    var m = (location.pathname || "").match(/^\/([a-z]{2})\//);
    return m ? m[1] : "en";
  }
  function key() { return "ttw-progress-v1-" + lang(); }
  function today() { return new Date().toISOString().slice(0, 10); }
  function load() {
    try {
      var raw = localStorage.getItem(key());
      if (!raw) return emptyProgress();
      var p = JSON.parse(raw), base = emptyProgress();
      TABLES.forEach(function (n) {
        var e = p.tables && p.tables[n];
        if (e) base.tables[n] = { answered: e.answered | 0, correct: e.correct | 0 };
      });
      base.lastDay = p.lastDay || null;
      base.dayStreak = p.dayStreak | 0;
      base.bestDayStreak = p.bestDayStreak | 0;
      base.daysTotal = p.daysTotal | 0;
      return base;
    } catch (e) { return emptyProgress(); }
  }
  function save(p) { try { localStorage.setItem(key(), JSON.stringify(p)); } catch (e) {} }

  /* Called by quiz.js / quick.js after every scored answer. */
  global.TTWRecordAnswer = function (tables, correct) {
    var p = recordAnswer(load(), tables, correct, today());
    save(p);
    renderAll();
    return p;
  };
  global.TTWMarkDay = function () { var p = load(); markDay(p, today()); save(p); renderAll(); };
  /* Read-only access to the store for sibling modules (ladder.js). */
  global.TTWLoadProgress = load;

  /* Print exactly one block: clone it to a body-level node, hide everything
     else via the ttw-printing print rules, restore on afterprint. */
  function printHTML(html) {
    var old = document.getElementById("ttw-print-clone");
    if (old) old.remove();
    var div = document.createElement("div");
    div.id = "ttw-print-clone";
    div.innerHTML = html;
    document.body.appendChild(div);
    document.body.classList.add("ttw-printing");
    function cleanup() {
      div.remove();
      document.body.classList.remove("ttw-printing");
      window.removeEventListener("afterprint", cleanup);
    }
    window.addEventListener("afterprint", cleanup);
    window.print();
  }
  global.TTWPrintHTML = printHTML;

  function buildReportHTML(p) {
    var d = reportData(p);
    var rows = d.perTable.map(function (r) {
      var state = r.mastered ? S.mastered : (r.answered > 0 ? S.in_progress : S.not_started);
      return "<tr><td>" + r.n + "</td><td>" + esc(state) + "</td><td>" +
        esc(fmt(S.per_table, { c: r.correct, a: r.answered })) + "</td></tr>";
    }).join("");
    var date = "";
    try { date = new Date().toLocaleDateString(); } catch (e) {}
    return "<h1>" + esc(S.report_title) + "</h1>" +
      (date ? '<p class="small">' + esc(date) + "</p>" : "") +
      '<p class="prog-count"><strong>' + esc(fmt(S.count_line, { m: d.masteredCount })) + "</strong> · " +
      esc(fmt(S.answered_line, { a: d.answered, c: d.correct })) + "</p>" +
      '<p class="prog-days">' + esc(fmt(S.day_streak, { d: d.dayStreak })) + " · " +
      esc(fmt(S.best_day_streak, { d: d.bestDayStreak })) + " · " +
      esc(fmt(S.days_total, { d: d.daysTotal })) + "</p>" +
      '<table class="report-table"><tbody>' + rows + "</tbody></table>" +
      '<p class="small">' + esc(S.rule) + " " + esc(S.device_only) + "</p>";
  }

  function fmt(tpl, map) {
    return String(tpl || "").replace(/\{(\w+)\}/g, function (m, k) { return map[k] !== undefined ? map[k] : m; });
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }

  function renderSummary(el, p) {
    var t = totals(p);
    el.innerHTML =
      '<p class="prog-count"><strong>' + esc(fmt(S.count_line, { m: masteredCount(p) })) + "</strong> · " +
      esc(fmt(S.answered_line, { a: t.answered, c: t.correct })) + " · " +
      esc(fmt(S.day_streak, { d: p.dayStreak })) + "</p>" +
      '<p class="small">' + esc(S.device_only) + "</p>";
  }

  function renderFull(el, p) {
    var t = totals(p), L = lang();
    var tiles = TABLES.map(function (n) {
      var e = p.tables[n], st = isMastered(e) ? "mastered" : (e.answered > 0 ? "progressing" : "fresh");
      var label = st === "mastered" ? S.mastered : (st === "progressing" ? S.in_progress : S.not_started);
      return '<a class="prog-tile ' + st + '" href="/' + L + "/practice/?t=" + n + '">' +
        '<span class="pt-num">' + n + '</span><span class="pt-state">' + esc(label) + "</span>" +
        '<span class="pt-detail">' + esc(fmt(S.per_table, { c: e.correct, a: e.answered })) + "</span></a>";
    }).join("");
    el.innerHTML =
      "<h2>" + esc(S.heading) + "</h2>" +
      '<p class="prog-count"><strong>' + esc(fmt(S.count_line, { m: masteredCount(p) })) + "</strong> · " +
      esc(fmt(S.answered_line, { a: t.answered, c: t.correct })) + "</p>" +
      '<p class="prog-days">' + esc(fmt(S.day_streak, { d: p.dayStreak })) + " · " +
      esc(fmt(S.best_day_streak, { d: p.bestDayStreak })) + " · " +
      esc(fmt(S.days_total, { d: p.daysTotal })) + "</p>" +
      '<div class="prog-grid">' + tiles + "</div>" +
      '<p class="small">' + esc(S.rule) + " " + esc(S.device_only) + "</p>" +
      '<div class="btn-row">' +
      '<button class="btn" type="button" data-ttw-report>' + esc(S.print_report) + "</button>" +
      '<button class="btn ghost" type="button" data-ttw-reset>' + esc(S.reset) + "</button></div>";
    var btn = el.querySelector("[data-ttw-reset]");
    if (btn) btn.addEventListener("click", function () {
      try { localStorage.removeItem(key()); } catch (e) {}
      renderAll();
    });
    var rbtn = el.querySelector("[data-ttw-report]");
    if (rbtn) rbtn.addEventListener("click", function () { printHTML(buildReportHTML(load())); });
  }

  function renderAll() {
    if (!S) return;
    var p = load();
    document.querySelectorAll("[data-ttw-progress]").forEach(function (el) { renderFull(el, p); });
    document.querySelectorAll("[data-ttw-progress-summary]").forEach(function (el) { renderSummary(el, p); });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", renderAll);
  else renderAll();
  document.addEventListener("ttw-progress-updated", renderAll);
})(typeof window !== "undefined" ? window : this);
