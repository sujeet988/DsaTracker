import { describe, expect, it } from "vitest";
import { localAdminFrom } from "./demo";

describe("localAdminFrom", () => {
  it("is not configured without an email and a password", () => {
    expect(localAdminFrom({})).toBeUndefined();
    expect(localAdminFrom({ VITE_ADMIN_EMAIL: "a@b.dev" })).toBeUndefined();
    expect(localAdminFrom({ VITE_ADMIN_PASSWORD: "secret" })).toBeUndefined();
  });

  it("reads the admin from the environment and defaults the name", () => {
    expect(localAdminFrom({ VITE_ADMIN_EMAIL: " a@b.dev ", VITE_ADMIN_PASSWORD: "secret" })).toEqual({
      email: "a@b.dev",
      password: "secret",
      name: "Admin",
    });
  });
});
