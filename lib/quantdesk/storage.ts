import type { Desk } from "../../app/model";
import {
  assetClasses, backgrounds, bottlenecks, goals,
  type CurriculumProgress, type ModuleProgress, type QuantDeskState, type UserQuantProfile,
} from "./types.ts";

export const STATE_KEY = "quantdesk_state_v2";
export const CORRUPT_PREFIX = STATE_KEY + "_corrupt_";
/** Written by app/feeds.tsx. Prices can be downloaded again, so they may be evicted. */
const PRICE_CACHE_PREFIX = "quantdesk-bars-";

export class StateError extends Error {}

type Dict = Record<string, unknown>;
const isDict = (v: unknown): v is Dict => typeof v === "object" && v !== null && !Array.isArray(v);
const isText = (v: unknown): v is string => typeof v === "string";
const oneOf = <T extends string>(list: readonly T[], v: unknown): v is T => list.includes(v as T);
const isComfort = (v: unknown) => Number.isInteger(v) && Number(v) >= 1 && Number(v) <= 5;
const now = () => new Date().toISOString();

export function emptyState(): QuantDeskState {
  return { schemaVersion: 2, updatedAt: now(), desk: null, deskVersion: 0, profile: null, intakeSkippedAt: null, curriculum: {} };
}

// Validation reports a problem instead of dropping data, so callers can keep the original.

function parseDesk(v: unknown): Desk {
  if (!isDict(v) || !Array.isArray(v.rows) || !isDict(v.settings)) throw new StateError("The workspace records are missing.");
  const s = v.settings;
  if (![s.name, s.university, s.course, s.rules].every(isText) || !Number.isFinite(s.hours)) throw new StateError("The workspace settings are incomplete.");
  v.rows.forEach((r: unknown, i) => {
    if (!isDict(r) || ![r.id, r.kind, r.title].every(isText)) throw new StateError(`Record ${i + 1} is not readable.`);
    if (r.kind === "Task" && (!isText(r.date) || !/^\d{4}-\d{2}-\d{2}$/.test(r.date) || !Number.isFinite(r.minutes)))
      throw new StateError(`Task “${r.title}” has an invalid date or duration.`);
  });
  return v as unknown as Desk;
}

export function parseProfile(v: unknown): UserQuantProfile {
  if (
    !isDict(v) || !oneOf(backgrounds, v.background) || !oneOf(goals, v.goal) || !oneOf(bottlenecks, v.biggestBottleneck) ||
    typeof v.weeklyHours !== "number" || !(v.weeklyHours > 0 && v.weeklyHours <= 168) ||
    !Array.isArray(v.preferredAssets) || !v.preferredAssets.every((a) => oneOf(assetClasses, a)) ||
    ![v.mathComfort, v.codingComfort, v.statsComfort].every(isComfort)
  ) throw new StateError("The learner profile is not valid.");
  return v as UserQuantProfile;
}

function parseProgress(v: unknown): CurriculumProgress {
  if (!isDict(v)) throw new StateError("The curriculum progress is not valid.");
  // Unknown module ids are kept. They may belong to content added later.
  for (const p of Object.values(v))
    if (!isDict(p) || !oneOf(["not-started", "in-progress", "completed"], p.status) || !Array.isArray(p.checked) || !p.checked.every(isText) || !isText(p.notes) || !isText(p.updatedAt))
      throw new StateError("The curriculum progress is not valid.");
  return v as CurriculumProgress;
}

/** Accepts a v2 state or a bare v1 workspace, which is what older exports contain. */
export function migrate(input: unknown): QuantDeskState {
  if (!isDict(input)) throw new StateError("This is not a QuantDesk backup.");
  if (input.schemaVersion === undefined) return { ...emptyState(), desk: parseDesk(input) };
  if (input.schemaVersion !== 2) throw new StateError("This data was saved by a different version of QuantDesk.");
  return {
    schemaVersion: 2,
    updatedAt: isText(input.updatedAt) ? input.updatedAt : now(),
    desk: input.desk == null ? null : parseDesk(input.desk),
    deskVersion: Number.isInteger(input.deskVersion) ? Number(input.deskVersion) : 0,
    profile: input.profile == null ? null : parseProfile(input.profile),
    intakeSkippedAt: isText(input.intakeSkippedAt) ? input.intakeSkippedAt : null,
    curriculum: parseProgress(input.curriculum ?? {}),
  };
}

export type LoadResult = {
  state: QuantDeskState;
  /** False when saving would overwrite data this build cannot read. */
  writable: boolean;
  warning?: string;
};

export function loadState(): LoadResult {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STATE_KEY);
  } catch {
    return { state: emptyState(), writable: false, warning: "Browser storage is unavailable." };
  }
  if (raw === null) return { state: emptyState(), writable: true };
  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
    return { state: migrate(parsed), writable: true };
  } catch {
    if (isDict(parsed) && typeof parsed.schemaVersion === "number" && parsed.schemaVersion > 2)
      return { state: emptyState(), writable: false, warning: "Local data was saved by a newer version of QuantDesk and has been left unchanged." };
    return setAside(raw);
  }
}

/** Move unreadable data to its own key. If that fails, block writes so it survives. */
function setAside(raw: string): LoadResult {
  const key = CORRUPT_PREFIX + Date.now();
  try {
    localStorage.setItem(key, raw);
    localStorage.removeItem(STATE_KEY);
    return { state: emptyState(), writable: true, warning: `Local data could not be read. The original is kept in browser storage as ${key}.` };
  } catch {
    return { state: emptyState(), writable: false, warning: "Local data could not be read and has been left unchanged." };
  }
}

function write(state: QuantDeskState) {
  const text = JSON.stringify(state);
  try {
    localStorage.setItem(STATE_KEY, text);
  } catch {
    // Most likely full. Clear cached prices and retry once. A failed write keeps the old value.
    Object.keys(localStorage).filter((k) => k.startsWith(PRICE_CACHE_PREFIX)).forEach((k) => localStorage.removeItem(k));
    localStorage.setItem(STATE_KEY, text);
  }
}

export type SaveResult = { ok: boolean; warning?: string };

/** Read, change and write in one synchronous step so other tabs' updates are kept. */
export function updateState(patch: (s: QuantDeskState) => Partial<Omit<QuantDeskState, "schemaVersion" | "updatedAt">>): SaveResult {
  const { state, writable, warning } = loadState();
  if (!writable) return { ok: false, warning };
  try {
    write({ ...state, ...patch(state), schemaVersion: 2, updatedAt: now() });
    return { ok: true, warning };
  } catch {
    return { ok: false, warning: "The local copy could not be saved. Browser storage may be full." };
  }
}

export type DeskSaveResult = SaveResult & { version: number };

/** Saves the workspace unless another tab has saved since `expected` was read. */
export function saveDesk(desk: Desk, expected: number): DeskSaveResult {
  const { state, warning } = loadState();
  // With no stored workspace there is nothing to protect, so the open copy is saved again.
  if (state.desk && state.deskVersion !== expected)
    return { ok: false, version: expected, warning: "This workspace changed in another tab. Reload before editing." };
  const version = expected + 1;
  const result = updateState(() => ({ desk, deskVersion: version }));
  return { ...result, warning: result.warning ?? warning, version: result.ok ? version : expected };
}

export const saveProfile = (profile: UserQuantProfile) => updateState(() => ({ profile: parseProfile(profile) }));

export const saveModuleProgress = (id: string, change: Partial<Omit<ModuleProgress, "updatedAt">>) =>
  updateState(({ curriculum }) => {
    const before = curriculum[id] ?? { status: "not-started", checked: [], notes: "" };
    return { curriculum: { ...curriculum, [id]: { ...before, ...change, updatedAt: now() } } };
  });

/** Ticks one checklist item and moves the module between not started and in progress. */
export const setChecklistItem = (moduleId: string, itemId: string, on: boolean) => {
  const before = loadState().state.curriculum[moduleId];
  const checked = (before?.checked ?? []).filter((id) => id !== itemId);
  if (on) checked.push(itemId);
  const status = on && before?.status === "completed" ? "completed" : checked.length ? "in-progress" : "not-started";
  return saveModuleProgress(moduleId, { checked, status });
};

/** Uses the open workspace, so an export works even when browser storage does not. */
export function exportState(desk: Desk, deskVersion: number): string {
  return JSON.stringify({ ...loadState().state, desk, deskVersion, updatedAt: now() }, null, 2);
}

export type ImportedState = {
  state: QuantDeskState;
  /** True for older exports, which carry no profile or curriculum progress to restore. */
  legacy: boolean;
};

/** Validates only. Nothing is stored until the caller applies the result. */
export function parseImport(text: string): ImportedState {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    throw new StateError("This file is not valid JSON.");
  }
  return { state: migrate(value), legacy: isDict(value) && value.schemaVersion === undefined };
}
