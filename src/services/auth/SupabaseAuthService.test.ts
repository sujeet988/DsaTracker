import type { SupabaseClient } from "@supabase/supabase-js";
import { describe, expect, it, vi } from "vitest";
import { SupabaseAuthService } from "./SupabaseAuthService";

const PROFILE = {
  id: "u1",
  email: "a@b.dev",
  name: "Ann",
  role: "learner",
  avatar_url: null,
  provider: "google",
  monthly_goal: 20,
  created_at: "2026-01-01T00:00:00Z",
};

/** A small stand-in for the Supabase client. Only what the auth service calls. */
function fakeClient(auth: Record<string, unknown>, profile: unknown = PROFILE) {
  const query = { select: () => query, eq: () => query, single: async () => ({ data: profile, error: null }) };
  return { auth, from: () => query } as unknown as SupabaseClient;
}

describe("SupabaseAuthService", () => {
  it("returns null when nobody is signed in", async () => {
    const db = fakeClient({ getSession: async () => ({ data: { session: null } }) });
    expect(await new SupabaseAuthService(db).getCurrentUser()).toBeNull();
  });

  it("loads the profile of the signed-in user (also after the Google redirect)", async () => {
    const db = fakeClient({ getSession: async () => ({ data: { session: { user: { id: "u1" } } } }) });
    const user = await new SupabaseAuthService(db).getCurrentUser();
    expect(user).toMatchObject({ id: "u1", name: "Ann", provider: "google" });
  });

  it("starts the Google redirect and returns null", async () => {
    const signInWithOAuth = vi.fn(async () => ({ error: null }));
    const user = await new SupabaseAuthService(fakeClient({ signInWithOAuth })).loginWithGoogle();
    expect(user).toBeNull();
    expect(signInWithOAuth).toHaveBeenCalledWith(expect.objectContaining({ provider: "google" }));
  });

  it("shows a friendly message for a wrong password", async () => {
    const db = fakeClient({ signInWithPassword: async () => ({ data: {}, error: { message: "Invalid login credentials" } }) });
    await expect(new SupabaseAuthService(db).login("a@b.dev", "bad")).rejects.toThrow("Email or password is incorrect.");
  });

  it("asks to confirm the email when sign-up gives no session", async () => {
    const db = fakeClient({ signUp: async () => ({ data: { user: { id: "u1" }, session: null }, error: null }) });
    await expect(new SupabaseAuthService(db).signup({ name: "Ann", email: "a@b.dev", password: "secret12" })).rejects.toThrow(
      /Check your email/,
    );
  });
});
