import { demoAccounts } from "@/config/demo";
import { MockAuthService } from "./MockAuthService";

describe("demo accounts", () => {
  const auth = new MockAuthService();

  it.each(demoAccounts)("$label can log in", async ({ email, password }) => {
    const user = await auth.login(email, password);
    expect(user.email).toBe(email);
  });

  it("only the admin account has the admin role", async () => {
    const roles = await Promise.all(demoAccounts.map(async (a) => (await auth.login(a.email, a.password)).role));
    expect(roles).toEqual(["learner", "admin", "learner", "learner"]);
  });

  it("rejects a wrong password", async () => {
    await expect(auth.login("user1@demo.dev", "nope")).rejects.toThrow("incorrect");
  });
});
