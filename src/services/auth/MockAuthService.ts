import { appConfig } from "@/config/app";
import { delay, newId, publicUser, read, write, type StoredUser } from "@/services/repositories/local/db";
import type { User } from "@/types";
import { AuthError, type AuthService, type SignupInput } from "./AuthService";
import { session } from "./session";

/** Local mock: users live in localStorage. Never use this pattern with real passwords. */
export class MockAuthService implements AuthService {
  async getCurrentUser(): Promise<User | null> {
    await delay(60);
    const id = session.get();
    if (!id) return null;
    const user = read("users").find((u) => u.id === id);
    if (!user) {
      session.clear();
      return null;
    }
    return publicUser(user);
  }

  async login(email: string, password: string): Promise<User> {
    await delay();
    const user = read("users").find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!user || user.password !== password) throw new AuthError("Email or password is incorrect.");
    session.set(user.id);
    return publicUser(user);
  }

  async signup({ name, email, password }: SignupInput): Promise<User> {
    await delay();
    const users = read("users");
    if (users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase())) {
      throw new AuthError("An account with this email already exists. Log in instead.");
    }
    const user: StoredUser = {
      id: newId("user"),
      email: email.trim(),
      name: name.trim(),
      role: "learner",
      provider: "password",
      monthlyGoal: appConfig.defaults.monthlyGoal,
      createdAt: new Date().toISOString(),
      password,
    };
    write("users", [...users, user]);
    session.set(user.id);
    return publicUser(user);
  }

  /** Simulates Google sign-in with a fixed demo Google account. */
  async loginWithGoogle(): Promise<User> {
    await delay();
    const users = read("users");
    const email = "google.user@demo.dev";
    let user = users.find((u) => u.email === email);
    if (!user) {
      user = {
        id: newId("user"),
        email,
        name: "Google User",
        role: "learner",
        provider: "google",
        monthlyGoal: appConfig.defaults.monthlyGoal,
        createdAt: new Date().toISOString(),
      };
      write("users", [...users, user]);
    }
    session.set(user.id);
    return publicUser(user);
  }

  async logout(): Promise<void> {
    await delay(40);
    session.clear();
  }
}
