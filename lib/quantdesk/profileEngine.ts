import { curriculum, isReady, moduleInfo, refOf, type Skill } from "./curriculum.ts";
import type {
  AssetClass, Background, Bottleneck, CurriculumModule, CurriculumProgress, QuantGoal, UserQuantProfile,
} from "./types.ts";

// Pure rules: the same answers, progress and evidence always give the same plan.

export const labels = {
  background: { student: "Student", software: "Software engineer", data: "Data or analytics", finance: "Finance", "self-taught": "Self-taught", other: "Something else" } satisfies Record<Background, string>,
  goal: { "quant-research": "Quant research", "quant-trading": "Quant trading", "quant-development": "Quant development", "interview-prep": "Interview preparation", "personal-trading": "Trading my own account" } satisfies Record<QuantGoal, string>,
  asset: { "indian-equities": "Indian stocks", "us-equities": "US stocks", indices: "Indices", fx: "Currencies", crypto: "Crypto", futures: "Futures", options: "Options" } satisfies Record<AssetClass, string>,
  bottleneck: { direction: "Not sure what to do next", time: "Finding enough time", maths: "Maths", statistics: "Statistics", coding: "Coding", "finding-ideas": "Finding ideas to test", validation: "Trusting my results", "execution-discipline": "Sticking to a process" } satisfies Record<Bottleneck, string>,
  skill: { math: "Math", coding: "Coding", stats: "Stats", process: "Process" } satisfies Record<Skill, string>,
};

/** What the tracker already knows. Collected by the app so this file stays free of UI code. */
export type Evidence = {
  /** Diagnostic or mock scores, 0–100. null when untested. */
  math: number | null;
  coding: number | null;
  stats: number | null;
  /** Closed experiments and paper trades that stayed within their rules. */
  experiments: number;
  diagnosticDone: boolean;
  dueRevisions: number;
  todayTask: { id: string; title: string; minutes: number } | null;
};

export type Tier = "Starter" | "Foundation" | "Builder" | "Practitioner";
export type Readiness = { skill: Skill; score: number; basis: string };
export type Bucket = Skill | "review";
export type NextTask = {
  key: string;
  kind: "module" | "revision" | "diagnostic" | "session";
  title: string;
  why: string;
  minutes: number;
  moduleId?: string;
  itemId?: string;
  taskId?: string;
};
export type Plan = {
  tier: Tier;
  readiness: Readiness[];
  /** null once every module is complete. */
  start: CurriculumModule | null;
  startReason: string;
  /** True once the path has any saved progress. */
  resuming: boolean;
  /** Early modules the answers suggest can be skipped. They stay open to anyone. */
  assumed: string[];
  tasks: NextTask[];
  allocation: { bucket: Bucket; minutes: number }[];
  /** Estimated weeks to finish the remaining modules. */
  weeksLeft: number;
  practice: { label: string; symbol: string };
};

const clamp = (n: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, n));
/** Comfort 1–5 becomes 10, 30, 50, 70, 90. */
const fromComfort = (n: number) => n * 20 - 10;

function readinessOf(p: UserQuantProfile, progress: CurriculumProgress, e: Evidence): Readiness[] {
  const done = (m: CurriculumModule) => progress[m.id]?.status === "completed";
  const comfort = { math: p.mathComfort, coding: p.codingComfort, stats: p.statsComfort };
  const skills = (["math", "coding", "stats"] as const).map((skill): Readiness => {
    const measured = e[skill];
    // Test results outweigh self-rating. Finished modules count until there is a test.
    if (measured !== null) return { skill, score: Math.round(0.3 * fromComfort(comfort[skill]) + 0.7 * measured), basis: "Mostly test scores" };
    const finished = curriculum.filter((m) => moduleInfo[m.id].skill === skill && done(m)).length;
    return { skill, score: Math.min(95, fromComfort(comfort[skill]) + 5 * finished), basis: finished ? "Self-rating and modules" : "Self-rating" };
  });
  const modules = curriculum.filter((m) => moduleInfo[m.id].skill === "process");
  const finished = modules.filter(done).length;
  return [...skills, {
    skill: "process",
    score: Math.round((60 * finished) / modules.length + 8 * Math.min(5, e.experiments)),
    basis: finished || e.experiments ? `${finished} modules, ${e.experiments} rule-following ${e.experiments === 1 ? "trade or test" : "trades or tests"}` : "Grows with modules and logged experiments",
  }];
}

function tierOf(r: Readiness[]): Tier {
  const skills = r.slice(0, 3).map((x) => x.score);
  // Averaging in the weakest skill stops one strength from hiding a gap.
  const level = (skills.reduce((a, b) => a + b, 0) / 3 + Math.min(...skills)) / 2;
  if (level < 35) return "Starter";
  if (level < 60) return "Foundation";
  return level >= 80 && r[3].score >= 50 ? "Practitioner" : "Builder";
}

/** Stage 0 needs a score of 50 to skip and Stage 1 needs 85. Later stages are never skipped. */
function assumedModules(r: Readiness[], progress: CurriculumProgress) {
  const score = Object.fromEntries(r.map((x) => [x.skill, x.score]));
  return curriculum
    .filter((m) => m.stage < 2 && !progress[m.id] && score[moduleInfo[m.id].skill] >= (m.stage === 0 ? 50 : 85))
    .map((m) => m.id);
}

const focusItems: Partial<Record<Bottleneck, string[]>> = {
  "finding-ideas": ["s3-backtest/hypothesis", "s2-survivorship/universe", "s4-journal/failed"],
  validation: ["s2-lookahead/timeline", "s3-walk-forward/lock", "s3-overfitting/count"],
  "execution-discipline": ["s4-journal/template", "s4-drawdown/limits", "s4-paper/checklist"],
};
const focusSkill: Partial<Record<Bottleneck, Skill>> = { maths: "math", coding: "coding", statistics: "stats" };

function nextTasks(p: UserQuantProfile, start: CurriculumModule | null, progress: CurriculumProgress, assumed: Set<string>, e: Evidence): NextTask[] {
  const sitting = p.biggestBottleneck === "time" ? 25 : p.weeklyHours < 5 ? 30 : 60;
  const open = (m: CurriculumModule) => progress[m.id]?.status !== "completed";
  const step = (m: CurriculumModule, itemId: string, why: string): NextTask => ({
    key: refOf(m.id, itemId), kind: "module", moduleId: m.id, itemId, why,
    title: m.starterChecklist.find((c) => c.id === itemId)!.text,
    minutes: Math.min(sitting, Math.round(m.estimatedMinutes / m.starterChecklist.length / 5) * 5),
  });
  const left = (m: CurriculumModule) => m.starterChecklist.filter((c) => !progress[m.id]?.checked.includes(c.id));
  const steps = (m: CurriculumModule, why: string) => left(m).map((c) => step(m, c.id, why));

  // Slot 1: what the tracker needs first.
  const tracker: NextTask[] = [];
  if (e.dueRevisions) tracker.push({ key: "revision", kind: "revision", title: `Review ${e.dueRevisions} due ${e.dueRevisions === 1 ? "card" : "cards"}`, why: "Recall works best on the day it is due", minutes: clamp(e.dueRevisions * 3, 5, 30) });
  if (!e.diagnosticDone) tracker.push({ key: "diagnostic", kind: "diagnostic", title: "Take the starting diagnostic", why: "Replaces self-ratings with measured scores", minutes: 45 });
  if (e.todayTask) tracker.push({ key: "session-" + e.todayTask.id, kind: "session", taskId: e.todayTask.id, title: e.todayTask.title, why: "Already in today’s planner", minutes: e.todayTask.minutes });

  // Slot 2: the next step on the path. Slot 3: the stated bottleneck.
  const path = start ? steps(start, `Next step in ${start.title}`) : [];
  const why = "Your bottleneck · " + labels.bottleneck[p.biggestBottleneck];
  const skill = focusSkill[p.biggestBottleneck];
  const ofSkill = curriculum.filter((m) => skill && moduleInfo[m.id].skill === skill && open(m));
  const focusModule = ofSkill.find((m) => !assumed.has(m.id) && m.prerequisites.every((id) => assumed.has(id) || progress[id]?.status === "completed")) 
    // Past the basics but waiting on another subject: practise the next module in this skill, not a skipped one.
    ?? (ofSkill.some((m) => assumed.has(m.id)) ? ofSkill.find((m) => !assumed.has(m.id)) ?? ofSkill[0] : undefined);
  const focus = focusModule ? steps(focusModule, why) : (focusItems[p.biggestBottleneck] ?? []).flatMap((ref) => {
    const [id, item] = ref.split("/");
    const m = curriculum.find((x) => x.id === id)!;
    return open(m) && left(m).some((c) => c.id === item) ? [step(m, item, why)] : [];
  });
  const later = curriculum.filter((m) => m !== start && open(m) && !assumed.has(m.id)).flatMap((m) => steps(m, `Coming up in ${m.title}`));

  const queue: NextTask[] = [];
  const add = (list: NextTask[], n = 1) => {
    for (const t of list) {
      if (!n || queue.length === 3) return;
      if (queue.some((q) => q.key === t.key)) continue;
      queue.push(t);
      n--;
    }
  };
  add(tracker); add(path); add(focus);
  add([...path, ...tracker, ...later], 3);
  return queue;
}

const goalMix: Record<QuantGoal, Record<Skill, number>> = {
  "quant-research": { math: 25, coding: 25, stats: 30, process: 20 },
  "quant-trading": { math: 30, coding: 15, stats: 20, process: 35 },
  "quant-development": { math: 15, coding: 50, stats: 15, process: 20 },
  "interview-prep": { math: 35, coding: 30, stats: 20, process: 15 },
  "personal-trading": { math: 15, coding: 20, stats: 20, process: 45 },
};
const strengths: Partial<Record<Background, Skill>> = { software: "coding", data: "stats", finance: "process" };

function allocate(p: UserQuantProfile, r: Readiness[], early: boolean) {
  const mix = { ...goalMix[p.goal] };
  for (const { skill, score } of r) if (skill !== "process") mix[skill] *= 1 + (60 - score) / 100;
  if (early) mix.process *= 0.6;
  const strong = strengths[p.background];
  if (strong) mix[strong] *= 0.85;
  const focus = focusSkill[p.biggestBottleneck] ?? (focusItems[p.biggestBottleneck] ? "process" : undefined);
  if (focus) mix[focus] *= 1.3;

  // Work in 15-minute blocks and hand spare blocks to the largest remainders, so rows add up exactly.
  const blocks = Math.max(1, Math.round(p.weeklyHours * 4));
  const review = Math.round(blocks * 0.1);
  const sum = Object.values(mix).reduce((a, b) => a + b, 0);
  const rows = (Object.keys(mix) as Skill[]).map((bucket) => {
    const exact = ((blocks - review) * mix[bucket]) / sum;
    return { bucket, n: Math.floor(exact), rest: exact % 1 };
  });
  let spare = blocks - review - rows.reduce((a, x) => a + x.n, 0);
  for (const x of [...rows].sort((a, b) => b.rest - a.rest)) if (spare-- > 0) x.n++;
  return [...rows.map((x) => ({ bucket: x.bucket as Bucket, minutes: x.n * 15 })), { bucket: "review" as Bucket, minutes: review * 15 }];
}

const reviewWork = ["Recall", "Review", "Assessment", "Reassessment", "Diagnostic", "Diagnostic recall", "Recovery revision", "Spaced revision"];
const areaSkill: Record<string, Skill> = {
  Mathematics: "math", Probability: "math", Programming: "coding", DSA: "coding", Statistics: "stats",
  Finance: "process", Derivatives: "process", "Market microstructure": "process", "Trading practice": "process",
};
/** Which allocation row a planner task counts towards. */
export const bucketOf = (area?: string, activity?: string, role?: string): Bucket =>
  role === "recall" || reviewWork.includes(activity ?? "") ? "review" : areaSkill[area ?? ""] ?? "review";

const markets: Record<AssetClass, Plan["practice"]> = {
  "indian-equities": { label: "Reliance", symbol: "RELIANCE.NS" }, "us-equities": { label: "Apple", symbol: "AAPL" },
  indices: { label: "Nifty 50", symbol: "^NSEI" }, crypto: { label: "Bitcoin", symbol: "BTC-USD" },
  // An empty symbol opens the bundled currency data. Derivatives practise on the underlying index.
  fx: { label: "USD/INR", symbol: "" }, futures: { label: "Nifty 50", symbol: "^NSEI" }, options: { label: "Nifty 50", symbol: "^NSEI" },
};

export function buildPlan(p: UserQuantProfile, progress: CurriculumProgress, e: Evidence): Plan {
  const readiness = readinessOf(p, progress, e);
  const assumed = assumedModules(readiness, progress);
  const known = new Set(assumed);
  const remaining = curriculum.filter((m) => progress[m.id]?.status !== "completed" && !known.has(m.id));
  const start = remaining.find((m) => isReady(m, progress, known)) ?? null;
  const minutes = remaining.reduce((n, m) => n + m.estimatedMinutes * (1 - (progress[m.id]?.checked.length ?? 0) / m.starterChecklist.length), 0);
  return {
    tier: tierOf(readiness), readiness, start, assumed,
    resuming: Object.values(progress).some((m) => m.status !== "not-started"),
    startReason: !start ? "Every module is complete" : assumed.length ? `Skips ${assumed.length} earlier ${assumed.length === 1 ? "module" : "modules"} based on your scores` : "The first unfinished module on your path",
    tasks: nextTasks(p, start, progress, known, e),
    allocation: allocate(p, readiness, !!start && start.stage < 2),
    weeksLeft: Math.ceil(minutes / 60 / p.weeklyHours),
    practice: markets[p.preferredAssets[0]] ?? markets.indices,
  };
}
