import type { Desk } from "../../app/model";

export const backgrounds = ["student", "software", "data", "finance", "self-taught", "other"] as const;
export const goals = ["quant-research", "quant-trading", "quant-development", "interview-prep", "personal-trading"] as const;
export const assetClasses = ["indian-equities", "us-equities", "indices", "fx", "crypto", "futures", "options"] as const;
export const bottlenecks = ["direction", "time", "maths", "statistics", "coding", "finding-ideas", "validation", "execution-discipline"] as const;

export type Background = (typeof backgrounds)[number];
export type QuantGoal = (typeof goals)[number];
export type AssetClass = (typeof assetClasses)[number];
export type Bottleneck = (typeof bottlenecks)[number];
/** 1 = new to this, 5 = comfortable working unaided. */
export type Comfort = 1 | 2 | 3 | 4 | 5;

export type UserQuantProfile = {
  background: Background;
  goal: QuantGoal;
  weeklyHours: number;
  preferredAssets: AssetClass[];
  mathComfort: Comfort;
  codingComfort: Comfort;
  statsComfort: Comfort;
  biggestBottleneck: Bottleneck;
};

export type Stage = 0 | 1 | 2 | 3 | 4;
/** Ids are stored in saved progress. Never rename or reuse one. */
export type ChecklistItem = { id: string; text: string };

export type CurriculumModule = {
  id: string;
  stage: Stage;
  title: string;
  summary: string;
  /** Ids of modules to finish first. */
  prerequisites: string[];
  keyConcepts: string[];
  commonPitfalls: string[];
  estimatedMinutes: number;
  starterChecklist: ChecklistItem[];
};

export type ModuleStatus = "not-started" | "in-progress" | "completed";
export type ModuleProgress = {
  status: ModuleStatus;
  /** Ids of ticked checklist items. */
  checked: string[];
  notes: string;
  /** ISO timestamp of the last change. */
  updatedAt: string;
};
/** Keyed by module id. A missing key means not started. */
export type CurriculumProgress = Record<string, ModuleProgress>;

export type QuantDeskState = {
  schemaVersion: 2;
  /** ISO timestamp of the last write. */
  updatedAt: string;
  /**
   * The v1 Process Tracker workspace, kept verbatim. The server copy behind
   * /api/desk is authoritative; this is a local mirror for backup and offline use.
   */
  desk: Desk | null;
  /** Server version the mirror was taken from. 0 when it did not come from the server. */
  deskVersion: number;
  /** null until onboarding is complete. */
  profile: UserQuantProfile | null;
  /** ISO timestamp when onboarding was skipped, so the invitation stays hidden. */
  intakeSkippedAt: string | null;
  curriculum: CurriculumProgress;
};
