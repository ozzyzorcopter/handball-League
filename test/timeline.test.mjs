import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createRequire } from "node:module";
import { decodeEvents, timelineStats, timelineBounds, periodScores, mmss } from "../src/timeline.js";
const { parseSheetText } = createRequire(import.meta.url)("../.github/scripts/fetch-vhv.js");

const real = decodeEvents(parseSheetText(fs.readFileSync(new URL("./fixtures/clubee/gamesheet-2852684.txt", import.meta.url), "utf8").replace(/ /g, " ")).events);

test("decodeEvents keeps a running score that ends on the final score", () => {
  const last = real.filter(e => e.code === "G" || e.code === "S").at(-1);
  assert.equal(last.h, 30); assert.equal(last.a, 28);
  assert.equal(real[0].h + real[0].a, 1);
});
test("half-time and period scores", () => {
  assert.deepEqual(periodScores(real), [[18, 12], [12, 16]]);
  const b = timelineBounds(real);
  assert.equal(b.half, 1800); assert.equal(b.total, 3600);
});
test("stats: biggest leads, longest run and lead changes of the real match", () => {
  const s = timelineStats(real);
  assert.equal(s.maxHome, 8); assert.equal(s.maxAway, 1);
  assert.equal(s.run.n, 8); assert.equal(s.run.side, 1);
  assert.equal(s.changes, 1);
});
test("short youth games get shorter bounds", () => {
  const ev = decodeEvents([[1, 600, "G", 0, 1, "a"], [1, 1450, "G", 1, 2, "b"], [2, 1700, "G", 0, 1, "a"], [2, 2900, "G", 1, 2, "b"]]);
  const b = timelineBounds(ev);
  assert.equal(b.half, 1500); assert.equal(b.total, 3000);
  assert.equal(mmss(3540), "59:00");
});
