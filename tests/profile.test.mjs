import assert from "node:assert/strict";
import { test } from "node:test";
import { curriculum, moduleInfo } from "../lib/quantdesk/curriculum.ts";
import { conceptsFor, glossary, searchTerms } from "../lib/quantdesk/glossary.ts";
import { bucketOf, buildPlan } from "../lib/quantdesk/profileEngine.ts";
import { backgrounds, bottlenecks, goals } from "../lib/quantdesk/types.ts";

const base = { background: "student", goal: "quant-research", weeklyHours: 10, preferredAssets: ["indices"], mathComfort: 3, codingComfort: 3, statsComfort: 3, biggestBottleneck: "validation" };
const none = { math: null, coding: null, stats: null, experiments: 0, diagnosticDone: true, dueRevisions: 0, todayTask: null };
const all = (n) => ({ ...base, mathComfort: n, codingComfort: n, statsComfort: n });
const complete = (ids) => Object.fromEntries(ids.map((id) => [id, { status: "completed", checked: curriculum.find((m) => m.id === id).starterChecklist.map((c) => c.id), notes: "", updatedAt: "" }]));

test("every combination gives a stable, valid plan whose hours add up exactly", () => {
  for (const background of backgrounds) for (const goal of goals) for (const biggestBottleneck of bottlenecks)
    for (const comfort of [1, 3, 5]) for (const weeklyHours of [0.5, 2.5, 7, 15]) {
      const p = { ...all(comfort), background, goal, biggestBottleneck, weeklyHours };
      const plan = buildPlan(p, {}, none);
      assert.deepEqual(buildPlan(p, {}, none), plan);
      assert.equal(plan.allocation.reduce((n, a) => n + a.minutes, 0), weeklyHours * 60);
      assert.ok(plan.allocation.every((a) => a.minutes >= 0));
      assert.equal(plan.tasks.length, 3);
      assert.equal(new Set(plan.tasks.map((t) => t.key)).size, 3);
      assert.ok(plan.tasks.every((t) => t.minutes > 0));
      assert.ok(plan.readiness.every((r) => r.score >= 0 && r.score <= 100));
    }
});

test("comfort decides tier and starting module, and weak skills hold the tier down", () => {
  assert.deepEqual([buildPlan(all(1), {}, none).tier, buildPlan(all(1), {}, none).start.id], ["Starter", "s0-python"]);
  assert.deepEqual([buildPlan(all(3), {}, none).tier, buildPlan(all(3), {}, none).start.id], ["Foundation", "s1-inference"]);
  assert.deepEqual([buildPlan(all(5), {}, none).tier, buildPlan(all(5), {}, none).start.id], ["Builder", "s2-data-quality"]);
  const uneven = buildPlan({ ...all(5), codingComfort: 1 }, {}, none);
  assert.equal(uneven.start.id, "s0-python");
  assert.equal(uneven.tier, "Foundation");
});

test("test scores outweigh self-ratings", () => {
  const plan = buildPlan(all(5), {}, { ...none, math: 20, coding: 20, stats: 20 });
  assert.equal(plan.readiness[0].score, 41);
  assert.equal(plan.start.id, "s0-python");
});

test("the queue covers tracker work, the path and the bottleneck", () => {
  const plan = buildPlan(base, {}, { ...none, dueRevisions: 2, diagnosticDone: false });
  assert.equal(plan.tasks[0].kind, "revision");
  assert.equal(plan.tasks[1].moduleId, plan.start.id);
  assert.equal(plan.tasks[2].key, "s2-lookahead/timeline");
  assert.match(plan.tasks[2].why, /Trusting my results/);
  assert.ok(buildPlan({ ...base, biggestBottleneck: "time" }, {}, none).tasks.every((t) => t.minutes <= 25));
});

test("a bottleneck step matches the learner's level", () => {
  const focus = (p) => buildPlan({ ...base, ...p }, {}, none).tasks.find((t) => t.why.startsWith("Your bottleneck"));
  assert.equal(focus({ codingComfort: 4, biggestBottleneck: "coding" }).moduleId, "s1-numpy");
  assert.equal(focus({ mathComfort: 4, biggestBottleneck: "maths" }).moduleId, "s1-linear-algebra");
});

test("ticked steps leave the queue and finishing everything ends the path", () => {
  const first = buildPlan(all(1), {}, none).tasks[0];
  const after = buildPlan(all(1), { [first.moduleId]: { status: "in-progress", checked: [first.itemId], notes: "", updatedAt: "" } }, none);
  assert.ok(!after.tasks.some((t) => t.key === first.key));
  const end = buildPlan(base, complete(curriculum.map((m) => m.id)), none);
  assert.equal(end.start, null);
  assert.equal(end.weeksLeft, 0);
  assert.deepEqual(end.tasks, []);
});

test("goal and bottleneck shift the weekly time", () => {
  const share = (p, bucket) => buildPlan({ ...base, ...p }, {}, none).allocation.find((a) => a.bucket === bucket).minutes;
  assert.ok(share({ goal: "quant-development" }, "coding") > share({ goal: "quant-trading" }, "coding"));
  assert.ok(share({ biggestBottleneck: "maths" }, "math") > share({ biggestBottleneck: "time" }, "math"));
  assert.equal(bucketOf("Statistics", "Recall"), "review");
  assert.equal(bucketOf("DSA", "Practice"), "coding");
});

test("every module links to the tracker, classroom and glossary", () => {
  assert.deepEqual(Object.keys(moduleInfo).sort(), curriculum.map((m) => m.id).sort());
  for (const m of curriculum) {
    assert.ok(moduleInfo[m.id].weeks.length && moduleInfo[m.id].weeks.every((w) => w >= 1 && w <= 32));
    assert.ok(conceptsFor({ title: m.title, moduleId: m.id }).terms.length, "no concepts for " + m.id);
  }
  assert.equal(new Set(glossary.map((t) => t.id)).size, glossary.length);
  for (const t of glossary) for (const id of t.modules) assert.ok(moduleInfo[id], t.id + " links to " + id);
});

test("concepts match whole words and fall back to the subject", () => {
  const ids = (s) => conceptsFor(s).terms.map((t) => t.id);
  assert.ok(ids({ title: "Derive Bayes’ rule with examples" }).includes("bayes"));
  assert.ok(ids({ title: "Option payoffs & parity" }).includes("parity"));
  assert.ok(!ids({ title: "Complete the task", area: "DSA" }).includes("spread"));
  const fallback = conceptsFor({ title: "Tidy desk", area: "Statistics" });
  assert.equal(fallback.exact, false);
  assert.ok(fallback.terms.length && fallback.terms.every((t) => t.area === "Statistics"));
  assert.ok(searchTerms("kelly").some((t) => t.id === "kelly"));
});
