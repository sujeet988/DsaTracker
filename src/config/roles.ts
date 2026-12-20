import type { Role } from "@/types";

/**
 * Every privileged action in the app. To add one: add it here and grant it to roles below.
 * The UI uses `can()` to decide what to show; services use `assertCan()` to refuse the action.
 */
export type Action =
  | "question:create"
  | "question:update"
  | "question:delete"
  | "pattern:create"
  | "course:create"
  | "course:publish"
  | "user:list"
  | "plan:assign"
  | "admin:view";

const ALL_ACTIONS: readonly Action[] = [
  "question:create",
  "question:update",
  "question:delete",
  "pattern:create",
  "course:create",
  "course:publish",
  "user:list",
  "plan:assign",
  "admin:view",
];

/** Add a role (e.g. "instructor") to the Role type, then list its actions here. */
export const ROLE_PERMISSIONS: Record<Role, readonly Action[]> = {
  learner: [],
  admin: ALL_ACTIONS,
};
