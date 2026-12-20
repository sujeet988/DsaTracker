import { currentStreak, solvedDates, solvedSummary } from "@/core/stats";
import { useLearningData } from "@/core/useLearningData";

/** Small streak and solved chips for the top bar. Shows nothing while loading. */
export function TopbarStats() {
  const { questions, progressMap, isLoading, error } = useLearningData();
  if (isLoading || error) return null;
  const streak = currentStreak(solvedDates(questions, progressMap));
  const { solved, total } = solvedSummary(questions, progressMap);
  return (
    <div className="d-none d-sm-flex align-items-center gap-2">
      <span className="stat-chip" title="Current streak">
        <i className="bi bi-fire text-warning" aria-hidden="true" /> {streak}
        <span className="visually-hidden"> day streak</span>
      </span>
      <span className="stat-chip" title="Questions solved">
        <i className="bi bi-check2-circle text-success" aria-hidden="true" /> {solved}/{total}
        <span className="visually-hidden"> solved</span>
      </span>
    </div>
  );
}
