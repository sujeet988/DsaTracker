import type { Action } from "./roles";

export interface NavItem {
  to: string;
  label: string;
  icon: string;
  end?: boolean;
  /** Hide the item unless the user can do this action. */
  permission?: Action;
  /** Show in the mobile bottom tab bar. */
  bottomTab?: boolean;
  /** Shown disabled with a "Soon" tag. */
  soon?: boolean;
  /** Icon color. Styles are in global.css (.tone-*). */
  tone: "teal" | "violet" | "amber" | "sky" | "slate";
}

/** Sidebar order. Add a page here and in the router. Quizzes, Courses, Billing and Admin return in later phases. */
export const NAV_ITEMS: NavItem[] = [
  { to: "/app", label: "Dashboard", icon: "grid-1x2", end: true, bottomTab: true, tone: "teal" },
  { to: "/app/roadmap", label: "Roadmap", icon: "signpost-split", bottomTab: true, tone: "violet" },
  { to: "/app/questions", label: "Questions", icon: "list-check", bottomTab: true, tone: "amber" },
  { to: "/app/practice", label: "Practice", icon: "code-slash", soon: true, tone: "slate" },
];
