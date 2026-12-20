/** Entitlement strings look like "course:dsa-core". Build them here, never inline. */
export const entitlement = {
  course: (slug: string) => `course:${slug}`,
  quiz: (slug: string) => `quiz:${slug}`,
  feature: (name: string) => `feature:${name}`,
};

/** The plan every signed-in user has. Its entitlements come from the plans data. */
export const FREE_PLAN_ID = "plan-free";
