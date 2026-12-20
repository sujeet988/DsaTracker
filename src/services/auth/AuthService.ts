import type { User } from "@/types";

export interface SignupInput {
  name: string;
  email: string;
  password: string;
}

/**
 * Authentication contract. MockAuthService implements it locally.
 * TODO(extension): add FirebaseAuthService / SupabaseAuthService / ApiAuthService implementing this,
 * and pick it in src/services/index.ts. Email verification and password reset belong here too.
 */
export interface AuthService {
  getCurrentUser(): Promise<User | null>;
  login(email: string, password: string): Promise<User>;
  signup(input: SignupInput): Promise<User>;
  loginWithGoogle(): Promise<User>;
  logout(): Promise<void>;
}

export class AuthError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "AuthError";
  }
}
