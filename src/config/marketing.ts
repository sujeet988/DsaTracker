/** Public-page and billing copy. Plain data so it can come from a CMS later. */
export const marketing = {
  headline: "Master DSA by pattern, not by luck",
  subhead: "A guided roadmap, progress tracking and quizzes, so you always know what to practice next.",
  features: [
    { icon: "signpost-split", title: "Roadmap by pattern", text: "Work through Arrays, Two Pointers, Graphs and more in a proven order." },
    { icon: "graph-up-arrow", title: "Progress tracking", text: "Streaks, an activity grid and monthly goals keep you consistent." },
    { icon: "patch-question", title: "Quizzes", text: "Check your understanding with single and multi-answer questions." },
  ],
  steps: [
    { title: "Pick a pattern", text: "Follow the roadmap from Arrays & Hashing to Graphs." },
    { title: "Solve and track", text: "Mark questions solved, bookmark the hard ones, add notes." },
    { title: "Check yourself", text: "Take a quiz to lock in what you learned." },
  ],
  finalCta: { title: "Ready to start?", text: "Create a free account and solve your first question today." },
  sidebar: { title: "Your Dashboard", searchPlaceholder: "Search questions", courseTreeTitle: "DSA Course" },
  upgradeBanner: { title: "Unlock every course", text: "System Design, all quizzes and more." },
  paymentsDisabled: "Payments are not enabled in this demo. An admin can grant a plan from the Admin page.",
  customPlanNote: "Lifetime and custom plans are granted by admins.",
  comparison: [
    { feature: "DSA Core roadmap", free: true, pro: true },
    { feature: "Progress tracking and streaks", free: true, pro: true },
    { feature: "DSA basics quiz", free: true, pro: true },
    { feature: "System Design course", free: false, pro: true },
    { feature: "Graphs deep dive quiz", free: false, pro: true },
    { feature: "New courses as they launch", free: false, pro: true },
  ],
};
