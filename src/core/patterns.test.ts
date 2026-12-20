import { moveToModule, nextPatternOrder, patternNameTaken } from "./patterns";
import type { Item } from "@/types";

const q = (id: string, moduleId: string, order: number): Item => ({
  kind: "question", id, moduleId, order, title: id, link: "https://x.test", difficulty: "Easy",
});

describe("moveToModule()", () => {
  const items = [q("a", "m1", 1), q("b", "m1", 2), q("c", "m2", 1)];

  it("moves a question to the end of the other pattern", () => {
    const result = moveToModule(items, ["a"], "m2");
    expect(result.find((i) => i.id === "a")).toMatchObject({ moduleId: "m2", order: 2 });
  });
  it("keeps the order of several moved questions", () => {
    const result = moveToModule(items, ["a", "b"], "m2");
    expect(result.filter((i) => i.moduleId === "m2").map((i) => [i.id, i.order])).toEqual([["a", 2], ["b", 3], ["c", 1]]);
  });
  it("starts at 1 for an empty pattern", () => {
    expect(moveToModule(items, ["a"], "new").find((i) => i.id === "a")).toMatchObject({ moduleId: "new", order: 1 });
  });
  it("leaves questions already in that pattern alone", () => {
    expect(moveToModule(items, ["c"], "m2")).toEqual(items);
  });
  it("does not change the input list", () => {
    const copy = JSON.stringify(items);
    moveToModule(items, ["a"], "m2");
    expect(JSON.stringify(items)).toBe(copy);
  });
});

describe("patternNameTaken()", () => {
  it("ignores case and spaces", () => expect(patternNameTaken(["Two Pointers"], "  two pointers ")).toBe(true));
  it("allows a new name", () => expect(patternNameTaken(["Two Pointers"], "Heap")).toBe(false));
});

describe("nextPatternOrder()", () => {
  it("is one after the last", () => expect(nextPatternOrder([1, 5, 3])).toBe(6));
  it("starts at 1 when empty", () => expect(nextPatternOrder([])).toBe(1));
});
