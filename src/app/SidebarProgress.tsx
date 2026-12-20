import { Link } from "react-router-dom";
import { ProgressBar } from "react-bootstrap";
import { currentStreak, solvedDates, solvedSummary } from "@/core/stats";
import { useLearningData } from "@/core/useLearningData";

/** "Your progress" card above the user row: solved count, bar and streak. */
export function SidebarProgress({ onNavigate }: { onNavigate?: () => void }) {
  const { questions, progressMap, isLoading, error } = useLearningData();
  if (isLoading || error) return null;
  const { solved, total } = solvedSummary(questions, progressMap);
  const streak = currentStreak(solvedDates(questions, progressMap));
  const percent = total ? Math.round((solved / total) * 100) : 0;

  return (
    <Link to="/app/questions" onClick={onNavigate} className="progress-card hide-collapsed d-block text-decoration-none mx-3 mb-3" aria-label={`Your progress: ${solved} of ${total} solved, ${streak} day streak`}>
      <div className="d-flex align-items-baseline justify-content-between mb-2">
        <span className="small fw-semibold text-white">Your progress</span>
        <span className="small" style={{ color: "#5eead4" }}>{percent}%</span>
      </div>
      <ProgressBar now={percent} style={{ height: 6, background: "rgb(255 255 255 / 0.12)" }} aria-hidden="true" />
      <div className="d-flex justify-content-between mt-2 small" style={{ color: "#cbd5e1" }}>
        <span>{solved}/{total} solved</span>
        <span><i className="bi bi-fire text-warning" aria-hidden="true" /> {streak} day{streak === 1 ? "" : "s"}</span>
      </div>
    </Link>
  );
}
