import { courseState } from "@/core/courses";
import { useCourses, useModules, useViewer } from "@/core/queries";
import type { Course } from "@/types";
import { CourseTree } from "./CourseTree";

/** A course the user cannot open (locked or coming soon). Shown so they know it exists. */
function DisabledCourse({ course, badge }: { course: Course; badge: string }) {
  const icon = badge === "Pro" ? "lock" : course.icon ?? "collection";
  return (
    <span className="nav-link disabled" aria-disabled="true">
      <span className="icon-tile tone-slate"><i className={`bi bi-${icon}`} aria-hidden="true" /></span>
      <span className="flex-grow-1 nav-label">{course.title}</span>
      <span className="badge rounded-pill text-bg-secondary hide-collapsed">{badge}</span>
    </span>
  );
}

/** Every course in the sidebar: a full tree when it is open, a dimmed row when it is not. */
export function SidebarCourses({ onNavigate }: { onNavigate?: () => void }) {
  const courses = useCourses();
  const modules = useModules();
  const { viewer } = useViewer();
  const access = viewer ? { user: viewer.user, entitlements: viewer.entitlements } : null;
  const withContent = new Set((modules.data ?? []).map((m) => m.courseId));

  return (
    <ul className="list-unstyled mb-0 d-grid gap-1">
      {(courses.data ?? []).map((course) => {
        const state = courseState(course, { viewer: access, hasContent: withContent.has(course.id) });
        return (
          <li key={course.id}>
            {state.kind === "open" ? (
              <CourseTree course={course} onNavigate={onNavigate} />
            ) : (
              <DisabledCourse course={course} badge={state.kind === "upgrade" ? "Pro" : "Soon"} />
            )}
          </li>
        );
      })}
    </ul>
  );
}
