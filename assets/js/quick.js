/* Times Tables World — home-page quick question. Zero gate: one mixed
   question is already on screen when the home page loads; answering it
   records real progress via progress.js (both factors count). Uses the
   shared engine core from quiz.js (TTQuiz) and window.TT_STRINGS. */
(function () {
  "use strict";
  function init() {
    var box = document.getElementById("quick-box");
    if (!box || typeof window.TTQuiz === "undefined") return;
    var S = window.TT_STRINGS || {};
    var qText = box.querySelector("#qq-text");
    var input = box.querySelector("#qq-input");
    var checkBtn = box.querySelector("#qq-check");
    var newBtn = box.querySelector("#qq-new");
    var feedback = box.querySelector("#qq-feedback");
    var scoreEl = box.querySelector("#qq-score");
    var QS = window.TT_QUICK_STRINGS || {};
    var q = null, answered = 0, correct = 0, locked = false;

    function fmt(tpl, map) {
      return String(tpl || "").replace(/\{(\w+)\}/g, function (m, k) { return map[k] !== undefined ? map[k] : m; });
    }
    function renderScore() {
      if (scoreEl) scoreEl.textContent = fmt(QS.score_line, { c: correct, a: answered });
    }
    function next() {
      locked = false;
      q = window.TTQuiz.makeQuestion("mixed", { maxTable: 12 });
      qText.textContent = fmt(S.q_normal, { a: q.a, b: q.b });
      input.value = ""; feedback.textContent = ""; feedback.className = "q-feedback";
    }
    function submit() {
      if (!q || locked || input.value === "") return;
      locked = true; /* one answer per question — double-taps must not double-count */
      var ok = window.TTQuiz.checkAnswer(q, input.value);
      answered += 1;
      if (ok) correct += 1;
      if (typeof window.TTWRecordAnswer === "function") window.TTWRecordAnswer([q.a, q.b], ok);
      feedback.textContent = ok ? S.correct : fmt(S.wrong, { x: q.answer });
      feedback.className = "q-feedback " + (ok ? "ok" : "no");
      renderScore();
      setTimeout(next, ok ? 450 : 1400);
    }
    checkBtn.addEventListener("click", submit);
    newBtn.addEventListener("click", next);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") submit(); });
    renderScore();
    next();
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
