import { Link } from "react-router-dom";
import type { Course } from "@/types";

interface Props {
  courses: Course[];
  activeId: string;
  /** Page to link to, e.g. "/app/questions". */
  basePath: string;
  /** Slugs of courses this user cannot open yet (shown with a lock). */
  lockedIds?: Set<string>;
}

/** Switch between courses. Shows nothing when there is only one. */
export function CourseTabs({ courses, activeId, basePath, lockedIds = new Set() }: Props) {
  if (courses.length < 2) return null;
  return (
    <nav aria-label="Course" className="d-flex flex-wrap gap-2 mb-3">
      {courses.map((course) => {
        const active = course.id === activeId;
        return (
          <Link
            key={course.id}
            to={`${basePath}?course=${course.slug}`}
            className={`btn btn-sm ${active ? "btn-primary" : "btn-outline-secondary"}`}
            aria-current={active ? "page" : undefined}
          >
            <i className={`bi bi-${course.icon ?? "collection"} me-1`} aria-hidden="true" />
            {course.title}
            {lockedIds.has(course.id) && <i className="bi bi-lock-fill ms-1" aria-label="Locked" role="img" />}
          </Link>
        );
      })}
    </nav>
  );
}
