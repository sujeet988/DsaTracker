import { create } from "zustand";
import { authService } from "@/services";
import type { SignupInput } from "@/services/auth/AuthService";
import type { User } from "@/types";

interface AuthState {
  user: User | null;
  status: "loading" | "ready";
  init(): Promise<void>;
  login(email: string, password: string): Promise<User>;
  signup(input: SignupInput): Promise<User>;
  loginWithGoogle(): Promise<User | null>;
  logout(): Promise<void>;
  setUser(user: User): void;
}

/** Session state only. All other data lives in TanStack Query. */
export const useAuth = create<AuthState>((set) => ({
  user: null,
  status: "loading",
  async init() {
    const user = await authService.getCurrentUser().catch(() => null);
    set({ user, status: "ready" });
  },
  async login(email, password) {
    const user = await authService.login(email, password);
    set({ user });
    return user;
  },
  async signup(input) {
    const user = await authService.signup(input);
    set({ user });
    return user;
  },
  async loginWithGoogle() {
    const user = await authService.loginWithGoogle();
    if (user) set({ user });
    return user;
  },
  async logout() {
    await authService.logout();
    set({ user: null });
  },
  setUser(user) {
    set({ user });
  },
}));
