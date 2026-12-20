import { can, entitlementMatches, hasAccess } from "./permissions";

const learner = { role: "learner" as const };
const admin = { role: "admin" as const };

describe("can()", () => {
  it("lets admins manage questions", () => expect(can(admin, "question:create")).toBe(true));
  it("blocks learners from admin actions", () => expect(can(learner, "question:delete")).toBe(false));
  it("blocks signed-out visitors", () => expect(can(null, "admin:view")).toBe(false));
});

describe("entitlementMatches()", () => {
  it("matches exact", () => expect(entitlementMatches("course:dsa-core", "course:dsa-core")).toBe(true));
  it("matches a prefix wildcard", () => expect(entitlementMatches("course:*", "course:system-design")).toBe(true));
  it("does not cross prefixes", () => expect(entitlementMatches("course:*", "quiz:x")).toBe(false));
  it("matches the global wildcard", () => expect(entitlementMatches("*", "anything:here")).toBe(true));
});

describe("hasAccess()", () => {
  const free = { user: learner, entitlements: ["course:dsa-core"] };
  it("allows content with no requirement", () => expect(hasAccess(free, undefined)).toBe(true));
  it("allows an owned entitlement", () => expect(hasAccess(free, "course:dsa-core")).toBe(true));
  it("denies a missing entitlement", () => expect(hasAccess(free, "course:system-design")).toBe(false));
  it("allows pro wildcard", () => expect(hasAccess({ user: learner, entitlements: ["course:*"] }, "course:system-design")).toBe(true));
  it("lets admins in everywhere", () => expect(hasAccess({ user: admin, entitlements: [] }, "course:x")).toBe(true));
  it("denies signed-out visitors", () => expect(hasAccess(null, "course:x")).toBe(false));
});
