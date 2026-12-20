import { appConfig } from "@/config/app";
import { useCourses } from "@/core/queries";

/** Other courses, shown in the sidebar for visibility. They open once their content is built. */
export function OtherCourses() {
  const { data: courses } = useCourses();
  const others = (courses ?? []).filter((c) => c.id !== appConfig.roadmapCourseId);
  if (!others.length) return null;
  return (
    <ul className="list-unstyled mb-0">
      {others.map((course) => (
        <li key={course.id}>
          <span className="nav-link disabled" aria-disabled="true">
            <span className="icon-tile tone-slate"><i className={`bi bi-${course.accessLevel === "paid" ? "lock" : "collection"}`} aria-hidden="true" /></span>
            <span className="flex-grow-1 nav-label">{course.title}</span>
            <span className="badge rounded-pill text-bg-secondary hide-collapsed">{course.status === "soon" ? "Soon" : "Pro"}</span>
          </span>
        </li>
      ))}
    </ul>
  );
}
