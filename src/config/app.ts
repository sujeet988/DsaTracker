/**
 * App-wide settings. Everything here is fixed today but could later come from
 * an admin screen or an API (see README "What should become dynamic").
 */
const flag = (value: string | undefined, fallback: boolean) => (value === undefined ? fallback : value === "true");

export const appConfig = {
  name: "AlgoTrail",
  tagline: "Practice data structures and algorithms, one pattern at a time.",
  supportEmail: "support@algotrail.example",

  /** Which subject and course the app shows today. Becomes a user choice when more subjects ship. */
  activeSubjectSlug: "dsa",
  roadmapCourseId: "course-dsa-core",

  defaults: {
    monthlyGoal: 20,
    activityWeeks: 13,
    chartMonths: 6,
    simulatedLatencyMs: 120,
  },

  features: {
    useApi: flag(import.meta.env.VITE_USE_API, false),
    demoMode: flag(import.meta.env.VITE_DEMO_MODE, true),
    payments: false,
    /** Plans, billing and paid-content pages. Off while the app focuses on the free DSA course. */
    billing: false,
    googleSignIn: true,
  },
} as const;
