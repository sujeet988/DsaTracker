import type { Difficulty, ID, Module, QuestionItem } from "@/types";
import { DIFFICULTIES } from "@/types";
import { isSolved, type ProgressMap } from "./stats";

export interface QuestionFilters {
  search: string;
  /** Module (roadmap pattern) id, or "" for all. */
  moduleId: ID;
  difficulty: Difficulty | "";
  bookmarkedOnly: boolean;
  status: "" | "todo" | "attempted" | "solved";
}

export const NO_FILTERS: QuestionFilters = {
  search: "",
  moduleId: "",
  difficulty: "",
  bookmarkedOnly: false,
  status: "",
};

export function filterQuestions(
  questions: readonly QuestionItem[],
  progress: ProgressMap,
  filters: QuestionFilters,
): QuestionItem[] {
  const needle = filters.search.trim().toLowerCase();
  return questions.filter((q) => {
    const p = progress.get(q.id);
    if (needle && !q.title.toLowerCase().includes(needle)) return false;
    if (filters.moduleId && q.moduleId !== filters.moduleId) return false;
    if (filters.difficulty && q.difficulty !== filters.difficulty) return false;
    if (filters.bookmarkedOnly && !p?.bookmarked) return false;
    if (filters.status && (p?.status ?? "todo") !== filters.status) return false;
    return true;
  });
}

/** Keep the filters in the URL so a filtered list can be linked and survives refresh. */
export function filtersFromParams(params: URLSearchParams): QuestionFilters {
  const difficulty = params.get("difficulty") as Difficulty | null;
  return {
    search: params.get("q") ?? "",
    moduleId: params.get("pattern") ?? "",
    difficulty: difficulty && DIFFICULTIES.includes(difficulty) ? difficulty : "",
    bookmarkedOnly: params.get("bookmarked") === "1",
    status: "",
  };
}

export function filtersToParams(filters: QuestionFilters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.search) params.set("q", filters.search);
  if (filters.moduleId) params.set("pattern", filters.moduleId);
  if (filters.difficulty) params.set("difficulty", filters.difficulty);
  if (filters.bookmarkedOnly) params.set("bookmarked", "1");
  return params;
}

export function countSolved(questions: readonly QuestionItem[], progress: ProgressMap): number {
  return questions.filter((q) => isSolved(progress, q.id)).length;
}

export interface PatternGroup {
  /** The pattern (module). Undefined for questions whose pattern no longer exists. */
  module?: Module;
  title: string;
  questions: QuestionItem[];
}

/** Splits questions into sections, one per pattern, in roadmap order. Empty patterns are left out unless `includeEmpty`. */
export function groupByPattern(questions: readonly QuestionItem[], modules: readonly Module[], includeEmpty = false): PatternGroup[] {
  const known = new Set(modules.map((m) => m.id));
  const groups: PatternGroup[] = [...modules]
    .sort((a, b) => a.order - b.order)
    .map((module) => ({
      module,
      title: module.title,
      questions: questions.filter((q) => q.moduleId === module.id),
    }));
  const orphans = questions.filter((q) => !known.has(q.moduleId));
  if (orphans.length) groups.push({ title: "Other", questions: orphans });
  return includeEmpty ? groups : groups.filter((g) => g.questions.length > 0);
}

export function hasActiveFilters(filters: QuestionFilters): boolean {
  return filters.search !== "" || filters.moduleId !== "" || filters.difficulty !== "" || filters.bookmarkedOnly || filters.status !== "";
}
