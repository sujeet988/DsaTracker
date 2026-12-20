/** Demo-only values. Delete this file (and the demo repository) when real auth arrives. */
export const demoAccounts = [
  { label: "Learner", email: "learner@demo.dev", password: "demo1234" },
  { label: "Admin", email: "admin@demo.dev", password: "demo1234" },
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
