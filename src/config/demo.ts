/** Demo-only values. Delete this file (and the demo repository) when real auth arrives. */
export const demoAccounts = [
  { label: "Learner", email: "learner@demo.dev", password: "demo1234" },
  { label: "Admin", email: "admin@demo.dev", password: "demo1234" },
  { label: "User 1", email: "user1@demo.dev", password: "user11234" },
  { label: "User 2", email: "user2@demo.dev", password: "user21234" },
];

/** The account the simulated "Continue with Google" button signs in as. Real values go in .env.local. */
export const demoGoogleAccount = {
  email: import.meta.env.VITE_DEMO_GOOGLE_EMAIL || "google.user@demo.dev",
  name: import.meta.env.VITE_DEMO_GOOGLE_NAME || "Google User",
};

/** Emails that get the admin role when they sign in. Replace with real role management later. */
export const demoAdminEmails = (import.meta.env.VITE_DEMO_ADMIN_EMAILS ?? "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

interface AdminEnv {
  VITE_ADMIN_EMAIL?: string;
  VITE_ADMIN_PASSWORD?: string;
  VITE_ADMIN_NAME?: string;
}

/**
 * Your own admin login for the local demo, read from .env.local (git-ignored) so that no real
 * email or password is ever committed. Returns undefined when it is not configured.
 * Only for the local mock: a build that includes these values publishes them.
 */
export function localAdminFrom(env: AdminEnv) {
  const email = env.VITE_ADMIN_EMAIL?.trim();
  const password = env.VITE_ADMIN_PASSWORD;
  if (!email || !password) return undefined;
  return { email, password, name: env.VITE_ADMIN_NAME?.trim() || "Admin" };
}

export const localAdmin = localAdminFrom(import.meta.env);
