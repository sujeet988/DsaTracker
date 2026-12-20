import { Col, Row } from "react-bootstrap";
import { Link } from "react-router-dom";
import { EmptyState, ErrorState, Loading } from "@/components/States";
import { PageHeader } from "@/components/PageHeader";
import { ProgressLine } from "@/components/ProgressLine";
import { useAuth } from "@/core/auth";
import {
  activityGrid,
  currentStreak,
  monthlyTotals,
  nextUnsolved,
  roadmapProgress,
  solvedDates,
  solvedSummary,
  solvedThisMonth,
} from "@/core/stats";
import { useLearningData } from "@/core/useLearningData";
import { ItemView } from "@/item-renderers";
import { DIFFICULTIES } from "@/types";
import { ActivityGrid } from "./ActivityGrid";
import { MonthlyChart } from "./MonthlyChart";

export default function DashboardPage() {
  const user = useAuth((s) => s.user)!;
  const { questions, modules, progressMap, isLoading, error, refetch } = useLearningData();

  if (isLoading) return <Loading label="Loading your dashboard…" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const now = new Date();
  const dates = solvedDates(questions, progressMap);
  const summary = solvedSummary(questions, progressMap);
  const streak = currentStreak(dates, now);
  const next = nextUnsolved(modules, questions, progressMap);
  const steps = roadmapProgress(modules, questions, progressMap);
  const thisMonth = solvedThisMonth(dates, now);

  return (
    <>
      <PageHeader title={`Welcome back, ${user.name.split(" ")[0]}`} subtitle="Here is where you stand." />

      <Row className="g-3 mb-3">
        <Col lg={7}>
          <div className="card card-body card-hero h-100">
            <h2 className="h6 text-uppercase" style={{ opacity: 0.85 }}>Continue where you left off</h2>
            {next ? (
              <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
                <div className="fs-5">
                  <ItemView item={next} />
                  <div className="small text-body-secondary">
                    {modules.find((m) => m.id === next.moduleId)?.title}
                  </div>
                </div>
                <Link to={`/app/questions?pattern=${next.moduleId}`} className="btn btn-light">
                  Go to questions
                </Link>
              </div>
            ) : (
              <p className="mb-0">You have solved every question. Nice work!</p>
            )}
          </div>
        </Col>
        <Col sm={6} lg={2}>
          <div className="card card-body card-warm h-100">
            <div className="small text-body-secondary">Current streak</div>
            <div className="stat-value">
              <i className="bi bi-fire text-warning" aria-hidden="true" /> {streak}
            </div>
            <div className="small text-body-secondary">{streak === 1 ? "day" : "days"}</div>
          </div>
        </Col>
        <Col sm={6} lg={3}>
          <div className="card card-body card-fresh h-100">
            <div className="small text-body-secondary">Solved</div>
            <div className="stat-value">
              {summary.solved}
              <span className="fs-6 text-body-secondary"> / {summary.total}</span>
            </div>
            <ul className="list-unstyled small mb-0 mt-1">
              {DIFFICULTIES.map((d) => (
                <li key={d}>
                  <span className={`difficulty-${d}`}>{d}</span>: {summary.byDifficulty[d].solved}/{summary.byDifficulty[d].total}
                </li>
              ))}
            </ul>
          </div>
        </Col>
      </Row>

      <Row className="g-3 mb-3">
        <Col lg={5}>
          <div className="card card-body h-100">
            <h2 className="h6 mb-3">Activity</h2>
            <ActivityGrid weeks={activityGrid(dates, now)} />
          </div>
        </Col>
        <Col lg={7}>
          <div className="card card-body h-100">
            <div className="d-flex justify-content-between align-items-baseline">
              <h2 className="h6 mb-3">Solved per month</h2>
              <span className="small text-body-secondary">
                This month: {thisMonth} / {user.monthlyGoal}
              </span>
            </div>
            <MonthlyChart data={monthlyTotals(dates, now)} goal={user.monthlyGoal} />
          </div>
        </Col>
      </Row>

      <div className="card card-body">
        <h2 className="h6 mb-3">Progress by pattern</h2>
        {steps.length === 0 ? (
          <EmptyState icon="signpost-split" title="No patterns yet" />
        ) : (
          <div className="d-grid gap-3">
            {steps.map((s) => (
              <div key={s.module.id}>
                <div className="d-flex justify-content-between small mb-1">
                  <Link to={`/app/questions?pattern=${s.module.id}`}>{s.module.title}</Link>
                  <span className="text-body-secondary">
                    {s.solved}/{s.total}
                  </span>
                </div>
                <ProgressLine solved={s.solved} total={s.total} label={s.module.title} />
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
