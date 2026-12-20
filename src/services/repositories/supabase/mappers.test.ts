import { describe, expect, it } from "vitest";
import { fromProgress, toItem, toPlan, toProgress, toUser } from "./mappers";

describe("supabase mappers", () => {
  it("maps a profile row to a user", () => {
    const user = toUser({
      id: "u1",
      email: "a@b.dev",
      name: "Ann",
      role: "admin",
      avatar_url: null,
      provider: "google",
      monthly_goal: 30,
      created_at: "2026-01-01T00:00:00Z",
    });
    expect(user).toMatchObject({ id: "u1", role: "admin", provider: "google", monthlyGoal: 30 });
    expect(user.avatarUrl).toBeUndefined();
  });

  it("maps a question row, and keeps the extra fields of other item kinds", () => {
    const base = { id: "i", module_id: "m", title: "T", sort_order: 2, link: null, difficulty: null };
    expect(toItem({ ...base, kind: "question", link: "https://x.dev", difficulty: "Hard", extra: {} })).toEqual({
      kind: "question",
      id: "i",
      moduleId: "m",
      title: "T",
      order: 2,
      link: "https://x.dev",
      difficulty: "Hard",
    });
    expect(toItem({ ...base, kind: "quiz", extra: { quizId: "qz" } })).toMatchObject({ kind: "quiz", quizId: "qz" });
  });

  it("round-trips progress", () => {
    const row = {
      user_id: "u",
      item_id: "i",
      status: "solved" as const,
      solved_at: "2026-01-01T00:00:00Z",
      bookmarked: true,
      note: null,
      updated_at: "2026-01-01T00:00:00Z",
    };
    expect(fromProgress(toProgress(row))).toEqual(row);
  });

  it("maps empty plan columns to missing fields", () => {
    const plan = toPlan({
      id: "plan-free",
      name: "Free",
      billing_type: "free",
      interval: null,
      price_minor: null,
      currency: null,
      entitlements: ["course:dsa-core"],
      is_public: true,
      features: [],
    });
    expect(plan.priceMinor).toBeUndefined();
    expect(plan.interval).toBeUndefined();
  });
});
