import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { marketing } from "@/config/marketing";
import { roadmapProgress } from "@/core/stats";
import { useUi } from "@/core/ui";
import { useLearningData } from "@/core/useLearningData";

/** The DSA course in the sidebar: a collapsible list of patterns with solved counts. */
export function CourseTree({ onNavigate }: { onNavigate?: () => void }) {
  const [open, setOpen] = useState(true);
  const { sidebarCollapsed, toggleSidebar } = useUi();
  const { questions, modules, progressMap } = useLearningData();
  const location = useLocation();
  const activePattern = new URLSearchParams(location.search).get("pattern");
  const onQuestions = location.pathname === "/app/questions";
  const steps = roadmapProgress(modules, questions, progressMap);
  const solved = steps.reduce((sum, s) => sum + s.solved, 0);
  const total = steps.reduce((sum, s) => sum + s.total, 0);

  return (
    <div>
      <button type="button" className="nav-link tree-toggle w-100" aria-expanded={open} aria-controls="course-tree" onClick={() => (sidebarCollapsed ? toggleSidebar() : setOpen(!open))}>
        <span className="icon-tile tone-sky"><i className="bi bi-braces" aria-hidden="true" /></span>
        <span className="flex-grow-1 text-start nav-label">{marketing.sidebar.courseTreeTitle}</span>
        <span className="small hide-collapsed">{solved}/{total}</span>
        <i className={`bi bi-chevron-${open ? "up" : "down"} small hide-collapsed`} aria-hidden="true" />
      </button>
      {open && (
        <ul id="course-tree" className="list-unstyled tree-list hide-collapsed">
          {steps.map((s) => {
            const active = onQuestions && activePattern === s.module.id;
            return (
              <li key={s.module.id}>
                <Link to={`/app/questions?pattern=${s.module.id}`} className={`tree-link ${active ? "active" : ""}`} aria-current={active ? "page" : undefined} onClick={onNavigate}>
                  <span className={`status-dot ${s.solved === s.total ? "done" : s.solved > 0 ? "doing" : ""}`} aria-hidden="true" />
                  <span className="flex-grow-1">{s.module.title}</span>
                  <span className={`small ${s.solved === s.total ? "text-success-emphasis" : ""}`}>
                    {s.solved === s.total ? <i className="bi bi-check-circle-fill" aria-label="Completed" role="img" /> : `${s.solved}/${s.total}`}
                  </span>
                </Link>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
