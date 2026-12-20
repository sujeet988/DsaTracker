import { courseContent, courseState } from "./courses";
import type { Course } from "@/types";

const base: Course = { id: "c", subjectId: "s", title: "T", slug: "t", description: "", status: "published", accessLevel: "free" };
const paid: Course = { ...base, accessLevel: "paid", requiredEntitlement: "course:t" };
const free = { user: { role: "learner" as const }, entitlements: [] };
const pro = { user: { role: "learner" as const }, entitlements: ["course:*"] };

describe("courseState()", () => {
  it("free course, logged out: Start free", () => expect(courseState(base, { viewer: null, hasContent: true }).label).toBe("Start free"));
  it("paid course, logged out: Log in to unlock", () => expect(courseState(paid, { viewer: null, hasContent: true }).label).toBe("Log in to unlock"));
  it("upcoming course is disabled", () => expect(courseState({ ...base, status: "soon" }, { viewer: null, hasContent: false })).toMatchObject({ label: "Coming soon", disabled: true }));
  it("paid course, free user: upgrade", () => expect(courseState(paid, { viewer: free, hasContent: true }).kind).toBe("upgrade"));
  it("paid course, pro user with content: open", () => expect(courseState(paid, { viewer: pro, hasContent: true }).kind).toBe("open"));
  it("unlocked course with no content is disabled", () => expect(courseState(paid, { viewer: pro, hasContent: false }).disabled).toBe(true));
});

describe("courseContent()", () => {
  const modules = [
    { id: "m1", courseId: "a", title: "One", order: 1 },
    { id: "m2", courseId: "b", title: "Two", order: 1 },
  ];
  const q = (id: string, moduleId: string) =>
    ({ kind: "question", id, moduleId, title: id, link: "", difficulty: "Easy", order: 1 }) as const;

  it("returns only the patterns and questions of that course", () => {
    const result = courseContent(modules, [q("x", "m1"), q("y", "m2")], "b");
    expect(result.modules.map((m) => m.id)).toEqual(["m2"]);
    expect(result.questions.map((x) => x.id)).toEqual(["y"]);
  });
  it("returns nothing for a course without patterns", () => {
    expect(courseContent(modules, [q("x", "m1")], "zzz")).toEqual({ modules: [], questions: [] });
  });
});
