import { STORAGE_PREFIX, read } from "./db";

describe("seed upgrade", () => {
  it("adds new seed courses and questions to data saved by an older version", () => {
    // An old browser: only the original DSA course was saved, with a user-made edit.
    localStorage.setItem(
      STORAGE_PREFIX + "courses",
      JSON.stringify([{ id: "course-dsa-core", title: "My renamed course", slug: "dsa-core" }]),
    );
    localStorage.setItem(STORAGE_PREFIX + "items", JSON.stringify([]));

    const courses = read("courses");
    expect(courses.map((c) => c.id)).toContain("course-system-design");
    expect(courses.find((c) => c.id === "course-dsa-core")?.title).toBe("My renamed course"); // edit kept
    expect(courses.find((c) => c.id === "course-dsa-core")?.icon).toBe("braces"); // new field filled in
    expect(read("items").some((i) => i.id === "q-sd-chat")).toBe(true);
  });

  it("only upgrades once, so deleting a seeded record sticks", () => {
    read("items"); // first read seeds and marks the version
    localStorage.setItem(STORAGE_PREFIX + "items", JSON.stringify([]));
    expect(read("items")).toEqual([]);
  });
});
