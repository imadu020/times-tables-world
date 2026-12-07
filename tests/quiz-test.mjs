/* Headless tests for the Times Tables World practice engine core.
   Run: node tests/quiz-test.mjs  (from the repo root) */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const TT = require("../assets/js/quiz.js");

let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; console.log("  PASS", name); }
  else { fail++; console.log("  FAIL", name); }
}

/* answer checking */
{
  const q = { a: 7, b: 8, answer: 56, kind: "normal" };
  ok(TT.checkAnswer(q, "56") === true, "checkAnswer accepts the right product");
  ok(TT.checkAnswer(q, "54") === false, "checkAnswer rejects a wrong product");
  ok(TT.checkAnswer(q, "") === false, "checkAnswer rejects empty input");
  ok(TT.checkAnswer(q, "abc") === false, "checkAnswer rejects non-numeric input");
  ok(TT.checkAnswer(q, " 56 ") === true, "checkAnswer trims spaces (parseInt)");
}

/* question generation — drill */
{
  const rand = TT.mulberry(42);
  let allOk = true;
  for (let i = 0; i < 500; i++) {
    const q = TT.makeQuestion("drill", { table: 7 }, rand);
    if (!(q.a === 7 || q.b === 7)) allOk = false;
    if (q.answer !== q.a * q.b) allOk = false;
    const other = q.a === 7 ? q.b : q.a;
    if (other < 1 || other > 12) allOk = false;
  }
  ok(allOk, "drill: 500 questions all use the chosen table, answers are true products");
}

/* question generation — mixed range */
{
  const rand = TT.mulberry(7);
  let allOk = true;
  for (let i = 0; i < 500; i++) {
    const q = TT.makeQuestion("mixed", { maxTable: 12 }, rand);
    if (q.a < 2 || q.a > 12 || q.b < 2 || q.b > 12) allOk = false;
    if (q.answer !== q.a * q.b) allOk = false;
  }
  ok(allOk, "mixed(12): factors stay in 2..12, answers are true products");
  const rand2 = TT.mulberry(9);
  let sawBig = false;
  for (let i = 0; i < 500; i++) {
    const q = TT.makeQuestion("mixed", { maxTable: 20 }, rand2);
    if (q.a > 12 || q.b > 12) sawBig = true;
    if (q.answer !== q.a * q.b) allOk = false;
  }
  ok(sawBig, "mixed(20): range really extends past 12");
}

/* question generation — reverse mode */
{
  const rand = TT.mulberry(123);
  let allOk = true;
  for (let i = 0; i < 500; i++) {
    const q = TT.makeQuestion("reverse", { maxTable: 12 }, rand);
    if (q.kind !== "reverse") allOk = false;
    if (q.a * q.answer !== q.product) allOk = false;   /* a × ? = product */
    if (TT.checkAnswer(q, String(q.b)) !== true) allOk = false;
    if (TT.checkAnswer(q, String(q.b + 1)) !== false) allOk = false;
  }
  ok(allOk, "reverse: a × answer always equals the shown product; checking works");
}

/* streak state machine */
{
  const s = new TT.Streak();
  let r = s.record(true);  ok(r.current === 1 && r.best === 1, "streak: 1 after first correct");
  r = s.record(true);      ok(r.current === 2 && r.best === 2, "streak: 2 after second correct");
  r = s.record(false);     ok(r.current === 0 && r.best === 2, "streak: resets on wrong, best kept");
  r = s.record(true);      ok(r.current === 1 && r.best === 2, "streak: rebuilds, best not lowered");
  r = s.record(true); r = s.record(true);
  ok(r.current === 3 && r.best === 3, "streak: new best recorded at 3");
}

/* timer */
{
  const t = new TT.Timer(60);
  ok(t.left === 60 && t.done === false, "timer: starts at 60, not done");
  ok(t.tick() === 59 && t.done === false, "timer: one tick → 59");
  const t2 = new TT.Timer(3);
  t2.tick(); t2.tick();
  ok(t2.left === 1 && t2.done === false, "timer: 3→1 after two ticks, still running");
  ok(t2.tick() === 0 && t2.done === true, "timer: hits 0 and reports done");
  ok(t2.tick() === 0 && t2.done === true, "timer: stays at 0 once done");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
