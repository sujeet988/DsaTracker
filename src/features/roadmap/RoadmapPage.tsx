import { Link } from "react-router-dom";
import { EmptyState, ErrorState, Loading } from "@/components/States";
import { PageHeader } from "@/components/PageHeader";
import { ProgressLine } from "@/components/ProgressLine";
import { roadmapProgress, type RoadmapStep } from "@/core/stats";
import { useLearningData } from "@/core/useLearningData";

const BUTTON_LABEL: Record<RoadmapStep["state"], string> = {
  start: "Start",
  continue: "Continue",
  review: "Review",
};

export default function RoadmapPage() {
  const { questions, modules, progressMap, isLoading, error, refetch } = useLearningData();
  if (isLoading) return <Loading label="Loading the roadmap…" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const steps = roadmapProgress(modules, questions, progressMap);

  return (
    <>
      <PageHeader title="Roadmap" subtitle="Work through the patterns in order. Each one builds on the last." />
      {steps.length === 0 ? (
        <EmptyState icon="signpost-split" title="The roadmap is empty">An admin can add questions to get started.</EmptyState>
      ) : (
        <ol className="list-unstyled d-grid gap-3">
          {steps.map((s) => (
            <li key={s.module.id} className="card card-body flex-row flex-wrap align-items-center gap-3">
              <span className="avatar" style={{ width: 40, height: 40 }} aria-hidden="true">
                {s.step}
              </span>
              <div className="flex-grow-1" style={{ minWidth: 200 }}>
                <h2 className="h6 mb-1">
                  <span className="visually-hidden">Step {s.step}: </span>
                  {s.module.title}
                </h2>
                <ProgressLine solved={s.solved} total={s.total} label={s.module.title} />
                <div className="small text-body-secondary mt-1">
                  {s.solved} of {s.total} solved
                </div>
              </div>
              <Link to={`/app/questions?pattern=${s.module.id}`} className={`btn ${s.state === "review" ? "btn-outline-primary" : "btn-primary"}`}>
                {BUTTON_LABEL[s.state]}
              </Link>
            </li>
          ))}
        </ol>
      )}
    </>
  );
}
