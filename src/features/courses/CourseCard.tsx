import { Link } from "react-router-dom";
import { courseState } from "@/core/courses";
import type { AccessSubject } from "@/core/permissions";
import type { Course } from "@/types";

interface Props {
  course: Course;
  viewer: AccessSubject | null;
  hasContent: boolean;
}

/** Where each kind of button goes. Add a kind in core/courses.ts and map it here. */
const DESTINATIONS = {
  "start-free": "/signup",
  "log-in": "/login",
  upgrade: "/app/billing",
} as const;

/** One course card, used on the public pages and inside the app. */
export function CourseCard({ course, viewer, hasContent }: Props) {
  const state = courseState(course, { viewer, hasContent });
  const locked = state.kind === "upgrade" || state.kind === "log-in";
  const destination = state.kind in DESTINATIONS ? DESTINATIONS[state.kind as keyof typeof DESTINATIONS] : undefined;
  // Logged-in visitors on a free course go straight to the roadmap.
  const roadmap = `/app/roadmap?course=${course.slug}`;
  const to = state.kind === "open" || (state.kind === "start-free" && viewer) ? roadmap : destination;

  return (
    <div className="card h-100">
      <div className="card-body d-flex flex-column">
        <div className="d-flex align-items-center gap-2 mb-2">
          <span className={`badge ${course.accessLevel === "free" ? "text-bg-success" : "text-bg-primary"}`}>
            {course.accessLevel === "free" ? "Free" : "Pro"}
          </span>
          {course.status === "soon" && <span className="badge text-bg-secondary">Coming soon</span>}
          {course.status === "draft" && <span className="badge text-bg-warning">Draft</span>}
          {locked && <i className="bi bi-lock-fill text-body-secondary ms-auto" aria-label="Locked" role="img" />}
        </div>
        <h2 className="h5">{course.title}</h2>
        <p className="text-body-secondary flex-grow-1">{course.description}</p>
        {to && !state.disabled ? (
          <Link to={to} className={`btn ${locked ? "btn-outline-primary" : "btn-primary"}`}>
            {state.label}
          </Link>
        ) : (
          <button type="button" className="btn btn-outline-secondary" disabled>
            {state.label}
          </button>
        )}
      </div>
    </div>
  );
}
