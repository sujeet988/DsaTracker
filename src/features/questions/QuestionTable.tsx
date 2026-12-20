import type { ReactNode } from "react";
import { Form } from "react-bootstrap";
import type { ID, ItemProgress, ProgressStatus, QuestionItem } from "@/types";

const STATUS_LABELS: Record<ProgressStatus, string> = { todo: "Todo", attempted: "Attempted", solved: "Solved" };

export interface QuestionTableActions {
  onToggleSelect(id: ID): void;
  onToggleAll(checked: boolean): void;
  onStatus(id: ID, status: ProgressStatus): void;
  onBookmark(id: ID, bookmarked: boolean): void;
  onNote(question: QuestionItem): void;
  onEdit(question: QuestionItem): void;
  onDelete(question: QuestionItem): void;
}

interface Props extends QuestionTableActions {
  /** Shown above the table, e.g. the pattern name and its progress. */
  heading?: ReactNode;
  questions: QuestionItem[];
  progress: Map<ID, ItemProgress>;
  selected: Set<ID>;
  isAdmin: boolean;
}

/** A table on desktop. On phones the CSS turns each row into a stacked card (see global.css). */
export function QuestionTable({ heading, questions, progress, selected, isAdmin, ...actions }: Props) {
  const allSelected = questions.length > 0 && questions.every((q) => selected.has(q.id));

  return (
    <div className="card mb-3 overflow-hidden">
      {heading}
      <table className="table align-middle mb-0 q-table">
        <thead>
          <tr>
            <th scope="col" style={{ width: 52 }}>
              <Form.Check aria-label="Select all questions" checked={allSelected} onChange={(e) => actions.onToggleAll(e.target.checked)} />
            </th>
            <th scope="col">Question</th>
            <th scope="col">Difficulty</th>
            <th scope="col">Status</th>
            <th scope="col" className="text-end">Actions</th>
          </tr>
        </thead>
        <tbody>
          {questions.map((q) => {
            const p = progress.get(q.id);
            const status = p?.status ?? "todo";
            return (
              <tr key={q.id} data-difficulty={q.difficulty} data-status={status}>
                <td className="q-select">
                  <span className="check-hit">
                    <Form.Check aria-label={`Select ${q.title}`} checked={selected.has(q.id)} onChange={() => actions.onToggleSelect(q.id)} />
                  </span>
                </td>
                <td className="q-title">
                  <a href={q.link} target="_blank" rel="noreferrer" className="fw-semibold">
                    {q.title}
                    <span className="visually-hidden"> (opens in a new tab)</span>
                  </a>
                </td>
                <td data-label="Difficulty"><span className={`fw-semibold difficulty-${q.difficulty}`}>{q.difficulty}</span></td>
                <td data-label="Status">
                  <Form.Select
                    size="sm"
                    className="status-select"
                    aria-label={`Status of ${q.title}`}
                    value={status}
                    onChange={(e) => actions.onStatus(q.id, e.target.value as ProgressStatus)}
                  >
                    {(Object.keys(STATUS_LABELS) as ProgressStatus[]).map((s) => (
                      <option key={s} value={s}>{STATUS_LABELS[s]}</option>
                    ))}
                  </Form.Select>
                </td>
                <td className="text-md-end text-nowrap">
                  <button
                    type="button"
                    className={`btn btn-icon bookmark-btn ${p?.bookmarked ? "on" : ""}`}
                    aria-pressed={!!p?.bookmarked}
                    aria-label={`Bookmark ${q.title}`}
                    onClick={() => actions.onBookmark(q.id, !p?.bookmarked)}
                  >
                    <i className={`bi bi-star${p?.bookmarked ? "-fill" : ""}`} aria-hidden="true" />
                  </button>
                  <button type="button" className="btn btn-icon" aria-label={`${p?.note ? "Edit" : "Add"} note for ${q.title}`} onClick={() => actions.onNote(q)}>
                    <i className={`bi bi-journal-${p?.note ? "text" : "plus"}`} aria-hidden="true" />
                  </button>
                  {isAdmin && (
                    <>
                      <button type="button" className="btn btn-icon" aria-label={`Edit ${q.title}`} onClick={() => actions.onEdit(q)}>
                        <i className="bi bi-pencil" aria-hidden="true" />
                      </button>
                      <button type="button" className="btn btn-icon text-danger" aria-label={`Delete ${q.title}`} onClick={() => actions.onDelete(q)}>
                        <i className="bi bi-trash" aria-hidden="true" />
                      </button>
                    </>
                  )}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
