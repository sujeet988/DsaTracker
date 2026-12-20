import type { SupabaseClient } from "@supabase/supabase-js";
import { toUser, type ProfileRow } from "@/services/repositories/supabase/mappers";
import type { User } from "@/types";
import { AuthError, type AuthService, type SignupInput } from "./AuthService";

/**
 * Real accounts with Supabase Auth: email and password, plus Google through OAuth.
 * The user's name, role and goal live in the `profiles` table (created by a database trigger on
 * sign-up). The role can only be changed in the database, never from the browser.
 */
export class SupabaseAuthService implements AuthService {
  constructor(private readonly db: SupabaseClient) {}

  async getCurrentUser(): Promise<User | null> {
    // After the Google redirect this also finishes the sign-in from the code in the URL.
    const { data } = await this.db.auth.getSession();
    return data.session ? this.profile(data.session.user.id) : null;
  }

  async login(email: string, password: string): Promise<User> {
    const { data, error } = await this.db.auth.signInWithPassword({ email: email.trim(), password });
    if (error || !data.user) throw new AuthError("Email or password is incorrect.");
    return this.profile(data.user.id);
  }

  async signup({ name, email, password }: SignupInput): Promise<User> {
    const { data, error } = await this.db.auth.signUp({
      email: email.trim(),
      password,
      options: { data: { name: name.trim() } },
    });
    if (error) throw new AuthError(error.message);
    // No session means the project asks users to confirm their email first.
    if (!data.session || !data.user) throw new AuthError("Account created. Check your email to confirm it, then log in.");
    return this.profile(data.user.id);
  }

  async loginWithGoogle(): Promise<User | null> {
    const { error } = await this.db.auth.signInWithOAuth({
      provider: "google",
      options: { redirectTo: `${window.location.origin}/login` },
    });
    if (error) throw new AuthError(error.message);
    return null; // The browser is leaving for Google.
  }

  async logout(): Promise<void> {
    await this.db.auth.signOut();
  }

  private async profile(userId: string): Promise<User> {
    const { data, error } = await this.db.from("profiles").select("*").eq("id", userId).single();
    if (error || !data) throw new AuthError("Your profile could not be loaded. Please try again.");
    return toUser(data as ProfileRow);
  }
}
