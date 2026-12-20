/* Times Tables World — practice engine. One engine, five languages:
   all UI text is injected by the build as window.TT_STRINGS (see build.py).
   The pure core (makeQuestion / checkAnswer / Streak / Timer) is exported
   for the node test suite — no DOM is touched outside init(). */
(function (global) {
  "use strict";

  function mulberry(seed) {
    var a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      var t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function int(rand, lo, hi) { return lo + Math.floor(rand() * (hi - lo + 1)); }

  /* mode: "drill" (one table), "mixed", "speed", "reverse"
     opts: { table (drill), maxTable (mixed/speed/reverse: 12 or 20), rand } */
  function makeQuestion(mode, opts, rand) {
    rand = rand || Math.random;
    var maxT = opts.maxTable || 12;
    var a, b;
    if (mode === "drill") {
      a = opts.table; b = int(rand, 1, 12);
      if (rand() < 0.5) { var t = a; a = b; b = t; }
      return { mode: mode, a: a, b: b, answer: a * b, kind: "normal" };
    }
    if (mode === "reverse") {
      a = int(rand, 2, maxT); b = int(rand, 2, 12);
      return { mode: mode, a: a, b: b, product: a * b, answer: b, kind: "reverse" };
    }
    /* mixed + speed */
    a = int(rand, 2, maxT); b = int(rand, 2, 12);
    return { mode: mode, a: a, b: b, answer: a * b, kind: "normal" };
  }

  function checkAnswer(q, value) {
    var v = parseInt(value, 10);
    if (isNaN(v)) return false;
    return v === q.answer;
  }

  function Streak() { this.current = 0; this.best = 0; }
  Streak.prototype.record = function (correct) {
    if (correct) { this.current += 1; if (this.current > this.best) this.best = this.current; }
    else { this.current = 0; }
    return { current: this.current, best: this.best };
  };

  function Timer(seconds) { this.total = seconds; this.left = seconds; this.done = false; }
  Timer.prototype.tick = function () {
    if (this.done) return this.left;
    this.left -= 1;
    if (this.left <= 0) { this.left = 0; this.done = true; }
    return this.left;
  };

  var api = { makeQuestion: makeQuestion, checkAnswer: checkAnswer, Streak: Streak, Timer: Timer, mulberry: mulberry };
  if (typeof module !== "undefined" && module.exports) { module.exports = api; }
  global.TTQuiz = api;

  /* ------------------------------------------------------------ DOM layer */
  if (typeof document === "undefined") return;
  var S = global.TT_STRINGS || {};
  var LS_BEST = "ttw-best-streak", LS_SPEED = "ttw-best-speed";
  function lsGet(k) { try { return parseInt(localStorage.getItem(k) || "0", 10) || 0; } catch (e) { return 0; } }
  function lsSet(k, v) { try { localStorage.setItem(k, String(v)); } catch (e) {} }

  function init() {
    var root = document.getElementById("quiz");
    if (!root) return;
    var modeSel = root.querySelector("#q-mode");
    var tableSel = root.querySelector("#q-table");
    var rangeSel = root.querySelector("#q-range");
    var tableRow = root.querySelector("#q-table-row");
    var rangeRow = root.querySelector("#q-range-row");
    var startBtn = root.querySelector("#q-start");
    var stage = root.querySelector("#q-stage");
    var qText = root.querySelector("#q-text");
    var qHint = root.querySelector("#q-hint");
    var input = root.querySelector("#q-input");
    var checkBtn = root.querySelector("#q-check");
    var feedback = root.querySelector("#q-feedback");
    var scoreEl = root.querySelector("#q-score");
    var streakEl = root.querySelector("#q-streak");
    var bestEl = root.querySelector("#q-best");
    var timeEl = root.querySelector("#q-time");
    var timeRow = root.querySelector("#q-time-row");
    var answeredEl = root.querySelector("#q-answered");
    var finishBox = root.querySelector("#q-finish");
    var againBtn = root.querySelector("#q-again");

    var streak = new Streak();
    streak.best = lsGet(LS_BEST);
    var state = null, timer = null, interval = null, locked = false;

    /* table pages link here as /practice/?t=7 — preselect drill on that table;
       home links here as /practice/?mode=speed — preselect that mode */
    try {
      var params = new URLSearchParams(location.search);
      var t = parseInt(params.get("t") || "", 10);
      if (t >= 1 && t <= 20) { modeSel.value = "drill"; tableSel.value = String(t); }
      var mparam = params.get("mode") || "";
      if (["drill", "mixed", "speed", "reverse"].indexOf(mparam) >= 0) modeSel.value = mparam;
    } catch (e) {}

    function fmt(tpl, map) {
      return tpl.replace(/\{(\w)\}/g, function (m, k) { return map[k] !== undefined ? map[k] : m; });
    }
    function syncMode() {
      var m = modeSel.value;
      tableRow.style.display = m === "drill" ? "" : "none";
      rangeRow.style.display = m === "drill" ? "none" : "";
    }
    modeSel.addEventListener("change", syncMode); syncMode();

    function renderStats() {
      scoreEl.textContent = state ? state.score : 0;
      answeredEl.textContent = state ? state.answered : 0;
      streakEl.textContent = streak.current;
      bestEl.textContent = streak.best;
    }
    function next() {
      locked = false;
      state.q = makeQuestion(state.mode, state.opts);
      if (state.q.kind === "reverse") {
        qText.textContent = fmt(S.q_reverse, { a: state.q.a, p: state.q.product });
        qHint.textContent = S.q_reverse_hint;
      } else {
        qText.textContent = fmt(S.q_normal, { a: state.q.a, b: state.q.b });
        qHint.textContent = "";
      }
      input.value = ""; feedback.textContent = ""; feedback.className = "q-feedback";
      input.focus();
    }
    function stopTimer() { if (interval) { clearInterval(interval); interval = null; } }
    function finish() {
      stopTimer();
      stage.style.display = "none"; finishBox.style.display = "";
      finishBox.querySelector("#q-finish-text").textContent = fmt(S.finished_text, { n: state.score });
      var bs = lsGet(LS_SPEED);
      if (state.score > bs) { lsSet(LS_SPEED, state.score); bs = state.score; }
      finishBox.querySelector("#q-finish-best").textContent = S.best_speed + ": " + bs;
    }
    function start() {
      stopTimer();
      var mode = modeSel.value;
      state = {
        mode: mode, score: 0, answered: 0, q: null,
        opts: { table: parseInt(tableSel.value, 10), maxTable: parseInt(rangeSel.value, 10) }
      };
      streak.current = 0;
      finishBox.style.display = "none"; stage.style.display = "";
      timeRow.style.display = mode === "speed" ? "" : "none";
      if (mode === "speed") {
        timer = new Timer(60);
        timeEl.textContent = timer.left;
        interval = setInterval(function () {
          timeEl.textContent = timer.tick();
          if (timer.done) finish();
        }, 1000);
      }
      if (typeof global.TTWMarkDay === "function") global.TTWMarkDay();
      renderStats(); next();
    }
    function submit() {
      if (!state || !state.q || locked) return;
      if (timer && timer.done) return;
      if (input.value === "") return;
      locked = true; /* one answer per question — double-taps must not double-count */
      var ok = checkAnswer(state.q, input.value);
      state.answered += 1;
      if (ok) state.score += 1;
      /* per-language progress (progress.js): drill credits its one table,
         every other mode credits both factors of the question */
      if (typeof global.TTWRecordAnswer === "function") {
        var credit = state.mode === "drill" ? [state.opts.table] : [state.q.a, state.q.b];
        global.TTWRecordAnswer(credit, ok);
      }
      var r = streak.record(ok);
      if (r.best > lsGet(LS_BEST)) lsSet(LS_BEST, r.best);
      feedback.textContent = ok ? S.correct : fmt(S.wrong, { x: state.q.answer });
      feedback.className = "q-feedback " + (ok ? "ok" : "no");
      renderStats();
      setTimeout(next, ok ? 450 : 1400);
    }
    startBtn.addEventListener("click", start);
    againBtn.addEventListener("click", start);
    checkBtn.addEventListener("click", submit);
    input.addEventListener("keydown", function (e) { if (e.key === "Enter") submit(); });
    renderStats();
    /* zero gate: a round is already running when the practice page opens —
       the Start button becomes Restart */
    startBtn.textContent = S.restart || S.start;
    start();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})(typeof window !== "undefined" ? window : this);
