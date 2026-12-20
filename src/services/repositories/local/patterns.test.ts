import { MockAuthService } from "@/services/auth/MockAuthService";
import { localRepositories } from ".";

const auth = new MockAuthService();
const { content } = localRepositories;
const courseId = "course-dsa-core";

describe("patterns (local repository)", () => {
  it("lets an admin add a pattern at the end of the roadmap", async () => {
    await auth.login("admin@demo.dev", "demo1234");
    const pattern = await content.createPattern({ courseId, title: "  Heap  " });
    expect(pattern).toMatchObject({ title: "Heap", order: 9, courseId });
    const titles = (await content.listModules(courseId)).map((m) => m.title);
    expect(titles.at(-1)).toBe("Heap");
  });

  it("rejects a duplicate name", async () => {
    await auth.login("admin@demo.dev", "demo1234");
    await expect(content.createPattern({ courseId, title: "two pointers" })).rejects.toThrow("already exists");
  });

  it("refuses learners", async () => {
    await auth.login("user1@demo.dev", "user11234");
    await expect(content.createPattern({ courseId, title: "Heap" })).rejects.toThrow("permission");
  });

  it("moves questions to another pattern (admin only)", async () => {
    await auth.login("admin@demo.dev", "demo1234");
    await content.moveQuestions(["q-two-sum"], "mod-graphs");
    const moved = (await content.listQuestions()).find((q) => q.id === "q-two-sum");
    expect(moved).toMatchObject({ moduleId: "mod-graphs", order: 3 });

    await auth.login("user1@demo.dev", "user11234");
    await expect(content.moveQuestions(["q-two-sum"], "mod-arrays")).rejects.toThrow("permission");
  });

  it("editing a question's pattern moves it too", async () => {
    await auth.login("admin@demo.dev", "demo1234");
    const q = (await content.listQuestions()).find((x) => x.id === "q-3sum")!;
    const updated = await content.updateQuestion(q.id, { title: q.title, link: q.link, difficulty: q.difficulty, moduleId: "mod-stack" });
    expect(updated.moduleId).toBe("mod-stack");
    expect(updated.order).toBe(3);
  });
});
