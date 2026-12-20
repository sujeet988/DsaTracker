import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "@/core/auth";
import { can } from "@/core/permissions";
import { roadmapProgress } from "@/core/stats";
import { useUi } from "@/core/ui";
import { useActiveCourse } from "@/core/useActiveCourse";
import { useLearningData } from "@/core/useLearningData";
import { AddPatternButton } from "@/features/patterns/AddPatternButton";
import type { Course } from "@/types";

/** One course in the sidebar: a collapsible list of its patterns with solved counts. */
export function CourseTree({ course, onNavigate }: { course: Course; onNavigate?: () => void }) {
  const { course: activeCourse } = useActiveCourse();
  const isActiveCourse = activeCourse?.id === course.id;
  const [open, setOpen] = useState(isActiveCourse);
  useEffect(() => {
    if (isActiveCourse) setOpen(true);
  }, [isActiveCourse]);

  const { sidebarCollapsed, toggleSidebar } = useUi();
  const { questions, modules, progressMap } = useLearningData(course.id);
  const canAddPattern = can(useAuth((s) => s.user), "pattern:create");
  const location = useLocation();
  const activePattern = new URLSearchParams(location.search).get("pattern");
  const onQuestions = location.pathname === "/app/questions";

  // Admins also see patterns that have no questions yet.
  const steps = roadmapProgress(modules, questions, progressMap, canAddPattern);
  const solved = steps.reduce((sum, s) => sum + s.solved, 0);
  const total = steps.reduce((sum, s) => sum + s.total, 0);
  const treeId = `course-tree-${course.slug}`;

  return (
    <div>
      <button
        type="button"
        className="nav-link tree-toggle w-100"
        aria-expanded={open}
        aria-controls={treeId}
        onClick={() => (sidebarCollapsed ? toggleSidebar() : setOpen(!open))}
      >
        <span className="icon-tile tone-sky"><i className={`bi bi-${course.icon ?? "collection"}`} aria-hidden="true" /></span>
        <span className="flex-grow-1 text-start nav-label">{course.title}</span>
        <span className="small hide-collapsed">{solved}/{total}</span>
        <i className={`bi bi-chevron-${open ? "up" : "down"} small hide-collapsed`} aria-hidden="true" />
      </button>
      {open && (
        <ul id={treeId} className="list-unstyled tree-list hide-collapsed">
          {steps.map((s) => {
            const active = onQuestions && isActiveCourse && activePattern === s.module.id;
            const done = s.total > 0 && s.solved === s.total;
            return (
              <li key={s.module.id}>
                <Link
                  to={`/app/questions?course=${course.slug}&pattern=${s.module.id}`}
                  className={`tree-link ${active ? "active" : ""}`}
                  aria-current={active ? "page" : undefined}
                  onClick={onNavigate}
                >
                  <span className={`status-dot ${done ? "done" : s.solved > 0 ? "doing" : ""}`} aria-hidden="true" />
                  <span className="flex-grow-1">{s.module.title}</span>
                  <span className={`small ${done ? "text-success-emphasis" : ""}`}>
                    {done ? <i className="bi bi-check-circle-fill" aria-label="Completed" role="img" /> : `${s.solved}/${s.total}`}
                  </span>
                </Link>
              </li>
            );
          })}
          {canAddPattern && (
            <li className="px-1 py-2">
              <AddPatternButton courseId={course.id} variant="outline-light" size="sm" className="w-100" />
            </li>
          )}
        </ul>
      )}
    </div>
  );
}
