import type { User } from "@/types";

export interface SignupInput {
  name: string;
  email: string;
  password: string;
}

/**
 * Authentication contract. MockAuthService (demo) and SupabaseAuthService (real accounts) implement it;
 * src/services/index.ts picks one. Password reset belongs here too when it is built.
 */
export interface AuthService {
  getCurrentUser(): Promise<User | null>;
  login(email: string, password: string): Promise<User>;
  signup(input: SignupInput): Promise<User>;
  /** Resolves with the user, or null when the browser is being sent to Google (real OAuth redirect). */
  loginWithGoogle(): Promise<User | null>;
  logout(): Promise<void>;
}

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}
