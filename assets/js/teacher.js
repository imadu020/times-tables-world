/* Times Tables World — teacher mode (Beyond-Winners Wave D).
   Two classroom tools on the practice page, both fed by the real practice
   engine (quiz.js makeQuestion, "mixed" mode):
   1. Projector mode — a full-screen overlay with one very large question
      at a time; the teacher advances with the button, Space or the arrow
      key, and reveals the answer when the class is ready. Nothing is
      scored and nothing is recorded to the progress store.
   2. A printable session sheet — 10 engine questions with their answers
      for the teacher and a blank column where the teacher records the
      class's results BY HAND. No student data is collected or stored;
      the sheet is paper.
   Pure core (makeSessionQuestions) is exported for the node test suite. */
(function (global) {
  "use strict";

  var Q = null;
  if (typeof module !== "undefined" && module.exports) {
    try { Q = require("./quiz.js"); } catch (e) { Q = null; }
  }
  if (!Q) Q = global.TTQuiz;

  var SHEET_COUNT = 10;

  function makeSessionQuestions(count, maxTable, rand, quizApi) {
    var engine = quizApi || Q;
    var out = [];
    for (var i = 0; i < count; i++) {
      out.push(engine.makeQuestion("mixed", { maxTable: maxTable || 12 }, rand));
    }
    return out;
  }

  var api = { SHEET_COUNT: SHEET_COUNT, makeSessionQuestions: makeSessionQuestions };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  global.TTTeacher = api;

  /* ------------------------------------------------------------ DOM layer */
  if (typeof document === "undefined") return;
  var S = global.TT_TEACHER_STRINGS || null;
  var E = global.TT_STRINGS || {};
  if (!S || !Q) return;

  function fmt(tpl, map) {
    return String(tpl || "").replace(/\{(\w+)\}/g, function (m, k) { return map[k] !== undefined ? map[k] : m; });
  }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;"); }
  function qText(q) { return fmt(E.q_normal, { a: q.a, b: q.b }); }

  function init() {
    var startBtn = document.getElementById("t-start");
    var sheetBtn = document.getElementById("t-sheet");
    var rangeSel = document.getElementById("t-range");
    var overlay = document.getElementById("projector");
    if (!startBtn || !overlay) return;
    var pjText = overlay.querySelector("#pj-text");
    var pjAnswer = overlay.querySelector("#pj-answer");
    var pjCount = overlay.querySelector("#pj-count");
    var pjNext = overlay.querySelector("#pj-next");
    var pjShow = overlay.querySelector("#pj-show");
    var pjExit = overlay.querySelector("#pj-exit");
    var current = null, shown = 0, open = false;

    function maxTable() { return rangeSel ? parseInt(rangeSel.value, 10) || 12 : 12; }

    function next() {
      current = Q.makeQuestion("mixed", { maxTable: maxTable() });
      shown += 1;
      pjText.textContent = qText(current);
      pjAnswer.textContent = "";
      pjCount.textContent = fmt(S.q_count, { i: shown });
    }
    function showAnswer() {
      if (current) pjAnswer.textContent = "= " + current.answer;
    }
    function openProjector() {
      open = true;
      shown = 0;
      overlay.hidden = false;
      document.body.classList.add("pj-open");
      if (overlay.requestFullscreen) { try { overlay.requestFullscreen(); } catch (e) {} }
      next();
    }
    function closeProjector() {
      open = false;
      overlay.hidden = true;
      document.body.classList.remove("pj-open");
      if (document.fullscreenElement && document.exitFullscreen) {
        try { document.exitFullscreen(); } catch (e) {}
      }
    }

    startBtn.addEventListener("click", openProjector);
    pjNext.addEventListener("click", next);
    pjShow.addEventListener("click", showAnswer);
    pjExit.addEventListener("click", closeProjector);
    document.addEventListener("keydown", function (e) {
      if (!open) return;
      if (e.key === "Escape") closeProjector();
      else if (e.key === " " || e.key === "ArrowRight") { e.preventDefault(); next(); }
      else if (e.key === "a" || e.key === "A") showAnswer();
    });
    document.addEventListener("fullscreenchange", function () {
      if (open && !document.fullscreenElement) { /* overlay stays as a fixed layer */ }
    });

    if (sheetBtn) sheetBtn.addEventListener("click", function () {
      var qs = makeSessionQuestions(SHEET_COUNT, maxTable());
      var rows = qs.map(function (q, i) {
        return "<tr><td>" + (i + 1) + "</td><td>" + esc(qText(q)) + "</td><td>" +
          q.answer + '</td><td class="sheet-mark"></td></tr>';
      }).join("");
      var html =
        "<h1>" + esc(S.sheet_title) + "</h1>" +
        '<p class="sheet-lines">' + esc(S.sheet_class) + " ______________________&nbsp;&nbsp;&nbsp;" +
        esc(S.sheet_date) + " ______________________</p>" +
        '<table class="sheet-table"><thead><tr><th>#</th><th>' + esc(S.sheet_q) + "</th><th>" +
        esc(S.sheet_answer) + "</th><th>" + esc(S.sheet_result) + "</th></tr></thead>" +
        "<tbody>" + rows + "</tbody></table>" +
        '<p class="sheet-tally">' + esc(fmt(S.sheet_tally, { n: qs.length })) + "</p>" +
        '<p class="small">' + esc(S.no_data) + "</p>";
      if (typeof global.TTWPrintHTML === "function") global.TTWPrintHTML(html);
    });
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof window !== "undefined" ? window : this);
