import { filterQuestions, filtersFromParams, filtersToParams, groupByPattern, NO_FILTERS } from "./questions";
import { toProgressMap } from "./stats";
import type { ItemProgress, Module, QuestionItem } from "@/types";

const q = (id: string, title: string, moduleId: string, difficulty: QuestionItem["difficulty"]): QuestionItem => ({
  kind: "question", id, title, moduleId, difficulty, link: "https://x.test", order: 1,
});
const questions = [q("1", "Two Sum", "m1", "Easy"), q("2", "3Sum", "m2", "Medium"), q("3", "Number of Islands", "m3", "Medium")];
const progress = toProgressMap([
  { userId: "u", itemId: "2", status: "solved", bookmarked: true, updatedAt: "" } as ItemProgress,
]);

describe("filterQuestions()", () => {
  const ids = (f: Partial<typeof NO_FILTERS>) => filterQuestions(questions, progress, { ...NO_FILTERS, ...f }).map((x) => x.id);
  it("returns everything with no filters", () => expect(ids({})).toEqual(["1", "2", "3"]));
  it("searches by title, ignoring case", () => expect(ids({ search: "sum" })).toEqual(["1", "2"]));
  it("filters by pattern", () => expect(ids({ moduleId: "m3" })).toEqual(["3"]));
  it("filters by difficulty", () => expect(ids({ difficulty: "Medium" })).toEqual(["2", "3"]));
  it("filters bookmarked only", () => expect(ids({ bookmarkedOnly: true })).toEqual(["2"]));
  it("combines filters", () => expect(ids({ search: "sum", difficulty: "Medium" })).toEqual(["2"]));
});

describe("URL params", () => {
  it("round-trips filters", () => {
    const filters = { ...NO_FILTERS, search: "two", moduleId: "m1", difficulty: "Easy" as const, bookmarkedOnly: true };
    expect(filtersFromParams(filtersToParams(filters))).toEqual(filters);
  });
  it("ignores an unknown difficulty", () => {
    expect(filtersFromParams(new URLSearchParams("difficulty=Nope")).difficulty).toBe("");
  });
});

describe("groupByPattern()", () => {
  const modules: Module[] = [
    { id: "m2", courseId: "c", title: "Second", order: 2 },
    { id: "m1", courseId: "c", title: "First", order: 1 },
    { id: "m9", courseId: "c", title: "Empty", order: 3 },
  ];
  it("groups in roadmap order and skips empty patterns", () => {
    const groups = groupByPattern(questions, modules);
    expect(groups.map((g) => g.title)).toEqual(["First", "Second", "Other"]);
    expect(groups[0].questions.map((x) => x.id)).toEqual(["1"]);
  });
  it("can include empty patterns", () => {
    expect(groupByPattern(questions, modules, true).map((g) => g.title)).toContain("Empty");
  });
  it("puts questions with an unknown pattern under Other", () => {
    const groups = groupByPattern(questions, modules);
    expect(groups.at(-1)).toMatchObject({ title: "Other" });
    expect(groups.at(-1)?.questions.map((x) => x.id)).toEqual(["3"]);
  });
});
