import { EmptyState } from "@/components/States";
import type { Course } from "@/types";

/** Shown instead of a course's content when the user's plan does not include it. */
export function CourseLocked({ course }: { course: Course }) {
  return (
    <EmptyState icon="lock" title={`${course.title} is a Pro course`}>
      Your plan does not include this course yet. An admin can grant access from the Admin page once it is available.
    </EmptyState>
  );
}
