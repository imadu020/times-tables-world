/* Headless tests for the Times Tables World progress core (Wave 4).
   Run: node tests/progress-test.mjs  (from the repo root) */
import { createRequire } from "node:module";
const require = createRequire(import.meta.url);
const P = require("../assets/js/progress.js");

let pass = 0, fail = 0;
function ok(cond, name) {
  if (cond) { pass++; console.log("  PASS", name); }
  else { fail++; console.log("  FAIL", name); }
}

/* empty state */
{
  const p = P.emptyProgress();
  ok(P.masteredCount(p) === 0, "empty progress: 0 tables mastered");
  const t = P.totals(p);
  ok(t.answered === 0 && t.correct === 0, "empty progress: 0 answered, 0 correct");
  ok(Object.keys(p.tables).length === 20, "empty progress tracks exactly tables 1-20");
}

/* mastery rule: >=10 correct AND >=80% accuracy */
{
  const p = P.emptyProgress();
  for (let i = 0; i < 9; i++) P.recordAnswer(p, [7], true, null);
  ok(!P.isMastered(p.tables[7]), "9 correct in a row: not yet mastered (needs 10)");
  P.recordAnswer(p, [7], true, null);
  ok(P.isMastered(p.tables[7]), "10 correct, 100% accuracy: mastered");
  ok(P.masteredCount(p) === 1, "masteredCount reports exactly 1");
}
{
  const p = P.emptyProgress();
  for (let i = 0; i < 10; i++) P.recordAnswer(p, [8], true, null);
  for (let i = 0; i < 3; i++) P.recordAnswer(p, [8], false, null);
  ok(!P.isMastered(p.tables[8]), "10 correct of 13 (77%): not mastered — accuracy gate holds");
  P.recordAnswer(p, [8], true, null);
  P.recordAnswer(p, [8], true, null);
  ok(P.isMastered(p.tables[8]), "12 correct of 15 (80%): mastered at the accuracy boundary");
}

/* recordAnswer: dedupe + range guard + both factors */
{
  const p = P.emptyProgress();
  P.recordAnswer(p, [6, 6, 99, 0], true, null);
  ok(p.tables[6].answered === 1 && p.tables[6].correct === 1, "duplicate / out-of-range factors counted once or ignored");
  P.recordAnswer(p, [6, 9], false, null);
  const t = P.totals(p);
  ok(t.answered === 3 && t.correct === 1, "mixed question credits both factors; totals add up");
}

/* day streaks */
{
  const p = P.emptyProgress();
  P.markDay(p, "2026-12-05");
  ok(p.dayStreak === 1 && p.daysTotal === 1, "first practice day: streak 1, 1 day total");
  P.markDay(p, "2026-12-05");
  ok(p.dayStreak === 1 && p.daysTotal === 1, "same day again: no double count");
  P.markDay(p, "2026-12-06");
  ok(p.dayStreak === 2 && p.bestDayStreak === 2, "next day: streak grows to 2");
  P.markDay(p, "2026-12-09");
  ok(p.dayStreak === 1 && p.bestDayStreak === 2 && p.daysTotal === 3, "gap day: streak restarts at 1, best kept");
}
{
  const p = P.emptyProgress();
  P.recordAnswer(p, [3], true, "2026-12-05");
  P.recordAnswer(p, [3], true, "2026-12-06");
  ok(p.dayStreak === 2, "recordAnswer with a date also advances the day streak");
}

console.log(`\n${pass} passed, ${fail} failed`);
process.exit(fail ? 1 : 0);
