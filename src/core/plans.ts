import { FREE_PLAN_ID } from "@/config/entitlements";
import type { Plan, Subscription } from "@/types";

export function isLive(sub: Subscription, now = new Date()): boolean {
  if (sub.status !== "active" && sub.status !== "trialing") return false;
  return !sub.currentPeriodEnd || new Date(sub.currentPeriodEnd) > now;
}

/** The user's current plan: their newest live subscription, else Free. */
export function currentPlan(plans: readonly Plan[], subs: readonly Subscription[], now = new Date()): Plan {
  const free = plans.find((p) => p.id === FREE_PLAN_ID) ?? plans.find((p) => p.billingType === "free");
  const live = subs.filter((s) => isLive(s, now));
  const sub = live[live.length - 1];
  const plan = sub && plans.find((p) => p.id === sub.planId);
  if (plan) return plan;
  if (!free) throw new Error("No free plan configured");
  return free;
}

/** Entitlements from every live subscription plus the Free plan. */
export function entitlementsFor(plans: readonly Plan[], subs: readonly Subscription[], now = new Date()): string[] {
  const set = new Set<string>();
  const free = plans.find((p) => p.id === FREE_PLAN_ID);
  free?.entitlements.forEach((e) => set.add(e));
  for (const s of subs) {
    if (!isLive(s, now)) continue;
    plans.find((p) => p.id === s.planId)?.entitlements.forEach((e) => set.add(e));
  }
  return [...set];
}

/** When a new subscription to this plan ends. Only recurring plans end. */
export function subscriptionEnd(plan: Plan, from = new Date()): string | undefined {
  if (plan.billingType !== "recurring") return undefined;
  const end = new Date(from);
  if (plan.interval === "month") end.setMonth(end.getMonth() + 1);
  if (plan.interval === "year") end.setFullYear(end.getFullYear() + 1);
  return end.toISOString();
}

export function isPaidPlan(plan: Plan): boolean {
  return plan.billingType !== "free";
}

export function formatPrice(plan: Plan): string {
  if (!plan.priceMinor) return "$0";
  const amount = plan.priceMinor / 100;
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: plan.currency ?? "USD",
    maximumFractionDigits: amount % 1 === 0 ? 0 : 2,
  }).format(amount);
}

/** Percent saved by paying yearly instead of 12 monthly payments. */
export function annualSavingsPercent(monthly: Plan | undefined, annual: Plan | undefined): number {
  if (!monthly?.priceMinor || !annual?.priceMinor) return 0;
  const full = monthly.priceMinor * 12;
  return Math.round(((full - annual.priceMinor) / full) * 100);
}
