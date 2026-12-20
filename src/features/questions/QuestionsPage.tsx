import { useState } from "react";
import { Button, Form } from "react-bootstrap";
import { useSearchParams } from "react-router-dom";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState, ErrorState, Loading } from "@/components/States";
import { toast } from "@/components/toast";
import { useAuth } from "@/core/auth";
import { can } from "@/core/permissions";
import { useBulkStatus, useDeleteQuestions, useSaveQuestion, useUpdateProgress } from "@/core/queries";
import {
  countSolved,
  filterQuestions,
  filtersFromParams,
  filtersToParams,
  groupByPattern,
  NO_FILTERS,
  type QuestionFilters as Filters,
} from "@/core/questions";
import { useLearningData } from "@/core/useLearningData";
import type { ID, ProgressStatus, QuestionItem } from "@/types";
import { BulkActionBar } from "./BulkActionBar";
import { NoteModal } from "./NoteModal";
import { PatternSection } from "./PatternSection";
import { QuestionFilters } from "./QuestionFilters";
import { QuestionFormModal } from "./QuestionFormModal";
import { QuestionLegend } from "./QuestionLegend";
import { useSelection } from "./useSelection";

/** Which pop-up is open, if any. */
type Dialog =
  | { kind: "add" }
  | { kind: "edit"; question: QuestionItem }
  | { kind: "note"; question: QuestionItem }
  | { kind: "delete"; ids: ID[]; label: string }
  | null;

/** Run an async action and show a success or error message. */
async function withToast(action: Promise<unknown>, successMessage: string) {
  try {
    await action;
    toast.success(successMessage);
  } catch (error) {
    toast.error(error);
  }
}

export default function QuestionsPage() {
  const isAdmin = can(useAuth((s) => s.user), "question:create");
  const [params, setParams] = useSearchParams();
  const filters = filtersFromParams(params);
  const { questions, modules, progressMap, isLoading, error, refetch } = useLearningData();

  const updateProgress = useUpdateProgress();
  const bulkStatus = useBulkStatus();
  const saveQuestion = useSaveQuestion();
  const deleteQuestions = useDeleteQuestions();

  const selection = useSelection();
  const [dialog, setDialog] = useState<Dialog>(null);

  if (isLoading) return <Loading label="Loading questions…" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const visible = filterQuestions(questions, progressMap, filters);
  const visibleIds = visible.map((q) => q.id);
  // Only act on ticked rows that are still shown, so a hidden row is never changed by accident.
  const selectedIds = visibleIds.filter((id) => selection.selected.has(id));
  const setFilters = (next: Filters) => setParams(filtersToParams(next), { replace: true });

  const saveProgress = (itemId: ID, patch: { status?: ProgressStatus; bookmarked?: boolean; note?: string }) =>
    updateProgress.mutate({ itemId, patch }, { onError: toast.error });

  async function markSelected(status: ProgressStatus) {
    const label = status === "solved" ? "solved" : "unsolved";
    await withToast(bulkStatus.mutateAsync({ ids: selectedIds, status }), `Marked ${selectedIds.length} as ${label}.`);
    selection.clear();
  }

  async function deleteQuestionsNow(ids: ID[]) {
    await withToast(deleteQuestions.mutateAsync(ids), ids.length === 1 ? "Question deleted." : `${ids.length} questions deleted.`);
    selection.clear();
    setDialog(null);
  }

  async function submitQuestionForm(input: Parameters<typeof saveQuestion.mutateAsync>[0]["input"]) {
    const editing = dialog?.kind === "edit" ? dialog.question : undefined;
    await withToast(saveQuestion.mutateAsync({ id: editing?.id, input }), editing ? "Question updated." : "Question added.");
    setDialog(null);
  }

  return (
    <>
      <PageHeader
        title="Questions"
        subtitle={`${countSolved(questions, progressMap)} of ${questions.length} solved`}
        actions={
          isAdmin && (
            <Button onClick={() => setDialog({ kind: "add" })}>
              <i className="bi bi-plus-lg me-1" aria-hidden="true" /> Add question
            </Button>
          )
        }
      />

      <QuestionFilters filters={filters} modules={modules} onChange={setFilters} />

      {selectedIds.length > 0 && (
        <BulkActionBar
          count={selectedIds.length}
          isAdmin={isAdmin}
          busy={bulkStatus.isPending}
          onMark={markSelected}
          onDelete={() => setDialog({ kind: "delete", ids: selectedIds, label: `${selectedIds.length} questions` })}
        />
      )}

      {visible.length === 0 ? (
        <EmptyState
          icon="search"
          title="No questions match"
          action={
            <Button variant="outline-primary" onClick={() => setFilters(NO_FILTERS)}>
              Clear filters
            </Button>
          }
        >
          Try a different search or filter.
        </EmptyState>
      ) : (
        <>
          <div className="d-flex flex-wrap align-items-center justify-content-between gap-2 mb-2">
            <Form.Check
              id="select-all-visible"
              label={`Select all ${visible.length} shown`}
              checked={selectedIds.length === visible.length}
              onChange={(e) => selection.setMany(visibleIds, e.target.checked)}
            />
            <QuestionLegend />
          </div>

          {groupByPattern(visible, modules).map((group) => (
            <PatternSection
              key={group.module?.id ?? "other"}
              group={group}
              progress={progressMap}
              selected={selection.selected}
              isAdmin={isAdmin}
              onSelectMany={selection.setMany}
              onToggleSelect={selection.toggle}
              onStatus={(id, status) => saveProgress(id, { status })}
              onBookmark={(id, bookmarked) => saveProgress(id, { bookmarked })}
              onNote={(question) => setDialog({ kind: "note", question })}
              onEdit={(question) => setDialog({ kind: "edit", question })}
              onDelete={(question) => setDialog({ kind: "delete", ids: [question.id], label: `"${question.title}"` })}
            />
          ))}
        </>
      )}

      {(dialog?.kind === "add" || dialog?.kind === "edit") && (
        <QuestionFormModal
          question={dialog.kind === "edit" ? dialog.question : undefined}
          modules={modules}
          saving={saveQuestion.isPending}
          onClose={() => setDialog(null)}
          onSubmit={submitQuestionForm}
        />
      )}

      {dialog?.kind === "note" && (
        <NoteModal
          title={dialog.question.title}
          initialNote={progressMap.get(dialog.question.id)?.note ?? ""}
          onClose={() => setDialog(null)}
          onSave={(note) => {
            saveProgress(dialog.question.id, { note });
            setDialog(null);
          }}
        />
      )}

      <ConfirmDialog
        show={dialog?.kind === "delete"}
        title="Delete question?"
        busy={deleteQuestions.isPending}
        onCancel={() => setDialog(null)}
        onConfirm={() => dialog?.kind === "delete" && deleteQuestionsNow(dialog.ids)}
      >
        {dialog?.kind === "delete" && <>This permanently deletes {dialog.label} and everyone&apos;s progress on it.</>}
      </ConfirmDialog>
    </>
  );
}
