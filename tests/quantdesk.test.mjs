import assert from "node:assert/strict";
import { beforeEach, test } from "node:test";
import { curriculum, modulesIn, nextModule } from "../lib/quantdesk/curriculum.ts";
import {
  CORRUPT_PREFIX, STATE_KEY, exportState, loadState, saveDesk, parseImport, saveModuleProgress, saveProfile,
} from "../lib/quantdesk/storage.ts";

// Like the browser, stored keys are own enumerable properties and a failed write changes nothing.
function fakeStorage(limit = Infinity) {
  const s = Object.create({
    getItem(k) { return Object.hasOwn(this, k) ? this[k] : null; },
    setItem(k, v) {
      const used = Object.keys(this).filter((x) => x !== k).reduce((n, x) => n + this[x].length, 0);
      if (used + v.length > limit) throw new Error("QuotaExceededError");
      this[k] = v;
    },
    removeItem(k) { delete this[k]; },
  });
  return s;
}
const desk = {
  curriculum: 1,
  rows: [
    { id: "a", kind: "Task", title: "Study", date: "2027-01-04", minutes: 60, done: true, custom: { kept: [1] } },
    { id: "b", kind: "Goal", title: "Solve", current: 3, target: 10 },
  ],
  settings: { name: "Quant", university: "U", course: "C", hours: 15, rules: "Paper only" },
  study: { 0: { code: "print(1)", notes: "n", practice: "", passed: true, done: false } },
  futureField: "kept",
};
const profile = {
  background: "student", goal: "quant-research", weeklyHours: 15, preferredAssets: ["indian-equities"],
  mathComfort: 3, codingComfort: 4, statsComfort: 2, biggestBottleneck: "validation",
};
beforeEach(() => { globalThis.localStorage = fakeStorage(); });

test("migrates the v1 workspace verbatim and leaves other keys alone", () => {
  localStorage.setItem("qd-current-practice-v1", "draft");
  assert.equal(saveDesk(desk, 18).ok, true);
  const { state } = loadState();
  assert.deepEqual(state.desk, desk);
  assert.equal(state.deskVersion, 19);
  assert.equal(localStorage.getItem("qd-current-practice-v1"), "draft");
});

test("workspace, profile and progress updates do not overwrite each other", () => {
  saveProfile(profile);
  saveModuleProgress("s0-python", { status: "in-progress", checked: ["assert"] });
  saveModuleProgress("s0-python", { notes: "ok" });
  saveDesk(desk, 2);
  const { state } = loadState();
  assert.deepEqual(state.profile, profile);
  assert.deepEqual(state.curriculum["s0-python"].checked, ["assert"]);
  assert.equal(state.curriculum["s0-python"].notes, "ok");
  assert.deepEqual(state.desk, desk);
});

test("an invalid profile is rejected and the saved one stays", () => {
  saveProfile(profile);
  assert.equal(saveProfile({ ...profile, mathComfort: 6 }).ok, false);
  assert.deepEqual(loadState().state.profile, profile);
});

test("export and import round trip, including older exports", () => {
  saveProfile(profile);
  saveModuleProgress("s0-python", { status: "completed" });
  const v2 = parseImport(exportState(desk, 4));
  assert.equal(v2.legacy, false);
  assert.deepEqual(v2.state.desk, desk);
  assert.deepEqual(v2.state.profile, profile);
  assert.equal(v2.state.curriculum["s0-python"].status, "completed");
  const v1 = parseImport(JSON.stringify(desk));
  assert.equal(v1.legacy, true);
  assert.deepEqual(v1.state.desk, desk);
});

test("import rejects unusable files without touching storage", () => {
  saveDesk(desk, 1);
  const before = localStorage.getItem(STATE_KEY);
  const bad = ["{", "[]", "{}", '{"schemaVersion":3}', JSON.stringify({ ...desk, rows: [{ id: "x" }] }),
    JSON.stringify({ ...desk, rows: [{ ...desk.rows[0], date: "soon" }] })];
  for (const text of bad) assert.throws(() => parseImport(text));
  assert.equal(localStorage.getItem(STATE_KEY), before);
});

test("corrupt data is set aside before anything is written", () => {
  localStorage.setItem(STATE_KEY, "{broken");
  const result = saveDesk(desk, 1);
  assert.equal(result.ok, true);
  assert.ok(result.warning);
  const key = Object.keys(localStorage).find((k) => k.startsWith(CORRUPT_PREFIX));
  assert.equal(localStorage.getItem(key), "{broken");
});

test("a stale tab cannot overwrite newer work, but a cleared store is refilled", () => {
  assert.equal(saveDesk(desk, 0).version, 1);
  assert.equal(saveDesk({ ...desk, futureField: "newer" }, 1).version, 2);
  const stale = saveDesk(desk, 1);
  assert.equal(stale.ok, false);
  assert.match(stale.warning, /another tab/);
  assert.equal(loadState().state.desk.futureField, "newer");
  localStorage.removeItem(STATE_KEY);
  assert.equal(saveDesk(desk, 2).ok, true);
  assert.deepEqual(loadState().state.desk, desk);
});

test("data from a newer version is never overwritten", () => {
  const raw = '{"schemaVersion":3,"new":true}';
  localStorage.setItem(STATE_KEY, raw);
  assert.equal(saveDesk(desk, 1).ok, false);
  assert.equal(localStorage.getItem(STATE_KEY), raw);
});

test("full storage evicts only cached prices, and a failed save keeps the old state", () => {
  globalThis.localStorage = fakeStorage(2000);
  localStorage.setItem("qd-current-practice-v1", "draft");
  localStorage.setItem("quantdesk-bars-AAPL", "x".repeat(1900));
  assert.equal(saveDesk(desk, 1).ok, true);
  assert.equal(localStorage.getItem("quantdesk-bars-AAPL"), null);
  assert.equal(localStorage.getItem("qd-current-practice-v1"), "draft");
  const before = localStorage.getItem(STATE_KEY);
  assert.equal(saveModuleProgress("s0-python", { notes: "y".repeat(3000) }).ok, false);
  assert.equal(localStorage.getItem(STATE_KEY), before);
});

test("curriculum is complete and its order respects prerequisites", () => {
  const seen = new Set();
  for (const m of curriculum) {
    assert.ok(!seen.has(m.id), "duplicate " + m.id);
    for (const p of m.prerequisites) assert.ok(seen.has(p), `${m.id} needs ${p} earlier`);
    assert.ok(m.keyConcepts.length && m.commonPitfalls.length && m.starterChecklist.length && m.estimatedMinutes > 0);
    assert.equal(new Set(m.starterChecklist.map((c) => c.id)).size, m.starterChecklist.length);
    seen.add(m.id);
  }
  for (const s of [0, 1, 2, 3, 4]) assert.ok(modulesIn(s).length);
  // Finishing whatever is suggested reaches every module.
  const progress = {};
  for (let m; (m = nextModule(progress)); ) progress[m.id] = { status: "completed" };
  assert.equal(Object.keys(progress).length, curriculum.length);
});
