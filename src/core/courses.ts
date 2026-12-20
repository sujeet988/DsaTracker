import { hasAccess, type AccessSubject } from "./permissions";
import type { Course, ID, Module, QuestionItem } from "@/types";

export type CourseActionKind = "start-free" | "log-in" | "upgrade" | "open" | "empty" | "soon";

export interface CourseState {
  kind: CourseActionKind;
  label: string;
  disabled: boolean;
}

interface Options {
  /** null when the visitor is logged out. */
  viewer: AccessSubject | null;
  /** Does the course have any modules yet? */
  hasContent: boolean;
}

/** What a course card should offer this visitor. One place, so public and app pages agree. */
export function courseState(course: Course, { viewer, hasContent }: Options): CourseState {
  if (course.status === "soon") return { kind: "soon", label: "Coming soon", disabled: true };

  if (!viewer) {
    return course.accessLevel === "free"
      ? { kind: "start-free", label: "Start free", disabled: false }
      : { kind: "log-in", label: "Log in to unlock", disabled: false };
  }

  if (!hasAccess(viewer, course.requiredEntitlement)) {
    return { kind: "upgrade", label: "Upgrade to unlock", disabled: false };
  }
  return hasContent
    ? { kind: "open", label: "Open course", disabled: false }
    : { kind: "empty", label: "Content coming soon", disabled: true };
}

/** The patterns (modules) of one course, and the questions inside them. */
export function courseContent(modules: readonly Module[], questions: readonly QuestionItem[], courseId: ID) {
  const courseModules = modules.filter((m) => m.courseId === courseId);
  const moduleIds = new Set(courseModules.map((m) => m.id));
  return { modules: courseModules, questions: questions.filter((q) => moduleIds.has(q.moduleId)) };
}
