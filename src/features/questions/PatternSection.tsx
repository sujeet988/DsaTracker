import { ProgressLine } from "@/components/ProgressLine";
import { countSolved, type PatternGroup } from "@/core/questions";
import type { ID, ItemProgress } from "@/types";
import { QuestionTable, type QuestionTableActions } from "./QuestionTable";

interface Props extends Omit<QuestionTableActions, "onToggleAll"> {
  group: PatternGroup;
  progress: Map<ID, ItemProgress>;
  selected: Set<ID>;
  isAdmin: boolean;
  /** Tick or untick every question in this section. */
  onSelectMany(ids: ID[], on: boolean): void;
}

/** One pattern: a heading with its progress, then its questions. */
export function PatternSection({ group, onSelectMany, ...table }: Props) {
  const total = group.questions.length;
  const solved = countSolved(group.questions, table.progress);

  const heading = (
    <section className="pattern-heading" aria-label={`${group.title}: ${solved} of ${total} solved`}>
      <h2 className="h6 mb-0">{group.title}</h2>
      <div className="d-flex align-items-center gap-2 ms-auto" style={{ minWidth: 150 }}>
        <div className="flex-grow-1">
          <ProgressLine solved={solved} total={total} label={group.title} />
        </div>
        <span className="small fw-semibold">
          {solved}/{total}
        </span>
      </div>
    </section>
  );

  return (
    <QuestionTable
      {...table}
      heading={heading}
      questions={group.questions}
      onToggleAll={(checked) => onSelectMany(group.questions.map((q) => q.id), checked)}
    />
  );
}
