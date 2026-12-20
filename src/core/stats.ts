import { appConfig } from "@/config/app";
import type { Difficulty, ID, ISODate, ItemProgress, Module, QuestionItem } from "@/types";
import { addDays, dayKey, monthKey, monthLabel, startOfDay } from "./dates";

export type ProgressMap = Map<ID, ItemProgress>;

export function toProgressMap(progress: readonly ItemProgress[]): ProgressMap {
  return new Map(progress.map((p) => [p.itemId, p]));
}

export function isSolved(map: ProgressMap, itemId: ID): boolean {
  return map.get(itemId)?.status === "solved";
}

export interface Count {
  solved: number;
  total: number;
}

export interface SolvedSummary extends Count {
  byDifficulty: Record<Difficulty, Count>;
}

export function solvedSummary(questions: readonly QuestionItem[], map: ProgressMap): SolvedSummary {
  const byDifficulty: Record<Difficulty, Count> = {
    Easy: { solved: 0, total: 0 },
    Medium: { solved: 0, total: 0 },
    Hard: { solved: 0, total: 0 },
  };
  let solved = 0;
  for (const q of questions) {
    byDifficulty[q.difficulty].total++;
    if (isSolved(map, q.id)) {
      solved++;
      byDifficulty[q.difficulty].solved++;
    }
  }
  return { solved, total: questions.length, byDifficulty };
}

/** Solve timestamps of questions that are currently solved. */
export function solvedDates(questions: readonly QuestionItem[], map: ProgressMap): ISODate[] {
  const ids = new Set(questions.map((q) => q.id));
  const dates: ISODate[] = [];
  for (const p of map.values()) {
    if (ids.has(p.itemId) && p.status === "solved" && p.solvedAt) dates.push(p.solvedAt);
  }
  return dates;
}

/**
 * Consecutive days with at least one solve, counting back from today.
 * If nothing is solved yet today, the streak counts back from yesterday (it is not broken until the day ends).
 */
export function currentStreak(dates: readonly ISODate[], today: Date = new Date()): number {
  const days = new Set(dates.map((d) => dayKey(new Date(d))));
  let cursor = startOfDay(today);
  if (!days.has(dayKey(cursor))) cursor = addDays(cursor, -1);
  let streak = 0;
  while (days.has(dayKey(cursor))) {
    streak++;
    cursor = addDays(cursor, -1);
  }
  return streak;
}

export interface ActivityDay {
  date: string; // day key
  count: number;
  future: boolean;
}

/**
 * `weeks` columns of 7 days (Sunday first). The last column holds the current week;
 * days after today are marked `future`.
 */
export function activityGrid(dates: readonly ISODate[], today: Date = new Date(), weeks: number = appConfig.defaults.activityWeeks): ActivityDay[][] {
  const counts = new Map<string, number>();
  for (const d of dates) {
    const k = dayKey(new Date(d));
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const t = startOfDay(today);
  const lastSunday = addDays(t, -t.getDay());
  const start = addDays(lastSunday, -7 * (weeks - 1));
  const grid: ActivityDay[][] = [];
  for (let w = 0; w < weeks; w++) {
    const col: ActivityDay[] = [];
    for (let d = 0; d < 7; d++) {
      const date = addDays(start, w * 7 + d);
      const k = dayKey(date);
      col.push({ date: k, count: counts.get(k) ?? 0, future: date > t });
    }
    grid.push(col);
  }
  return grid;
}

export interface MonthTotal {
  key: string; // "2026-12"
  label: string; // "Dec"
  solved: number;
}

/** Solves per month for the last `months` months, oldest first, ending with the current month. */
export function monthlyTotals(dates: readonly ISODate[], today: Date = new Date(), months: number = appConfig.defaults.chartMonths): MonthTotal[] {
  const counts = new Map<string, number>();
  for (const d of dates) {
    const k = monthKey(new Date(d));
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const out: MonthTotal[] = [];
  for (let i = months - 1; i >= 0; i--) {
    const m = new Date(today.getFullYear(), today.getMonth() - i, 1);
    const key = monthKey(m);
    out.push({ key, label: monthLabel(m), solved: counts.get(key) ?? 0 });
  }
  return out;
}

export interface RoadmapStep extends Count {
  module: Module;
  step: number;
  state: "start" | "continue" | "review";
}

/** Roadmap steps (one per module) in order, with progress. Modules without questions are skipped unless `includeEmpty`. */
export function roadmapProgress(
  modules: readonly Module[],
  questions: readonly QuestionItem[],
  map: ProgressMap,
  includeEmpty = false,
): RoadmapStep[] {
  const steps: RoadmapStep[] = [];
  for (const module of [...modules].sort((a, b) => a.order - b.order)) {
    const inModule = questions.filter((q) => q.moduleId === module.id);
    if (inModule.length === 0 && !includeEmpty) continue;
    const solved = inModule.filter((q) => isSolved(map, q.id)).length;
    const state = solved === 0 ? "start" : solved === inModule.length ? "review" : "continue";
    steps.push({ module, step: steps.length + 1, solved, total: inModule.length, state });
  }
  return steps;
}

/** The first unsolved question in roadmap order (module order, then question order). */
export function nextUnsolved(
  modules: readonly Module[],
  questions: readonly QuestionItem[],
  map: ProgressMap,
): QuestionItem | undefined {
  const moduleOrder = new Map(modules.map((m) => [m.id, m.order]));
  const inOrder = [...questions].sort(
    (a, b) => (moduleOrder.get(a.moduleId) ?? 999) - (moduleOrder.get(b.moduleId) ?? 999) || a.order - b.order,
  );
  return inOrder.find((q) => !isSolved(map, q.id));
}

export function solvedThisMonth(dates: readonly ISODate[], today: Date = new Date()): number {
  const k = monthKey(today);
  return dates.filter((d) => monthKey(new Date(d)) === k).length;
}
