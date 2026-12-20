import { describe, expect, it } from "vitest";
import { applyStatus, blankProgress } from "./progress";

const NOW = "2026-01-02T00:00:00.000Z";

describe("applyStatus", () => {
  it("records when a question is solved", () => {
    const p = applyStatus(blankProgress("u", "q"), "solved", NOW);
    expect(p.status).toBe("solved");
    expect(p.solvedAt).toBe(NOW);
  });

  it("clears the solved date when it is no longer solved", () => {
    const solved = applyStatus(blankProgress("u", "q"), "solved", NOW);
    expect(applyStatus(solved, "todo", NOW).solvedAt).toBeUndefined();
  });

  it("keeps the first solved date when the status does not change", () => {
    const solved = applyStatus(blankProgress("u", "q"), "solved", NOW);
    expect(applyStatus(solved, "solved", "2027-01-01T00:00:00.000Z")).toBe(solved);
  });
});
