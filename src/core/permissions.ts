import { ROLE_PERMISSIONS, type Action } from "@/config/roles";
import type { User } from "@/types";

export type { Action };

export function can(user: Pick<User, "role"> | null | undefined, action: Action): boolean {
  if (!user) return false;
  return ROLE_PERMISSIONS[user.role]?.includes(action) ?? false;
}

export class ForbiddenError extends Error {
  constructor(action: string) {
    super(`You do not have permission to do this (${action}).`);
    this.name = "ForbiddenError";
  }
}

/** Services call this before any privileged change. A real server must do the same. */
export function assertCan(user: Pick<User, "role"> | null | undefined, action: Action): void {
  if (!can(user, action)) throw new ForbiddenError(action);
}

/** Does a granted entitlement (maybe a wildcard like "course:*" or "*") cover the required one? */
export function entitlementMatches(granted: string, required: string): boolean {
  if (granted === "*" || granted === required) return true;
  if (granted.endsWith(":*")) return required.startsWith(granted.slice(0, -1)); // keep the colon
  return false;
}

export interface AccessSubject {
  user: Pick<User, "role">;
  entitlements: readonly string[];
}

/**
 * Can this viewer use content that needs `required`?
 * No requirement means open to everyone. Admins can access everything.
 */
export function hasAccess(subject: AccessSubject | null | undefined, required: string | undefined): boolean {
  if (!required) return true;
  if (!subject) return false;
  if (subject.user.role === "admin") return true;
  return subject.entitlements.some((granted) => entitlementMatches(granted, required));
}
