import { useState } from "react";
import { Button } from "react-bootstrap";
import { useSearchParams } from "react-router-dom";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { PageHeader } from "@/components/PageHeader";
import { EmptyState, ErrorState, Loading } from "@/components/States";
import { toast } from "@/components/toast";
import { useAuth } from "@/core/auth";
import { can } from "@/core/permissions";
import { useBulkStatus, useDeleteQuestions, useSaveQuestion, useUpdateProgress } from "@/core/queries";
import { filtersFromParams, filtersToParams, filterQuestions, type QuestionFilters as Filters } from "@/core/questions";
import { countSolved } from "@/core/questions";
import { useLearningData } from "@/core/useLearningData";
import type { ID, ProgressStatus, QuestionItem } from "@/types";
import { NoteModal } from "./NoteModal";
import { QuestionFilters } from "./QuestionFilters";
import { QuestionFormModal } from "./QuestionFormModal";
import { QuestionTable } from "./QuestionTable";

type Dialog =
  | { kind: "add" }
  | { kind: "edit"; question: QuestionItem }
  | { kind: "note"; question: QuestionItem }
  | { kind: "delete"; ids: ID[]; label: string }
  | null;

export default function QuestionsPage() {
  const user = useAuth((s) => s.user);
  const isAdmin = can(user, "question:create");
  const [params, setParams] = useSearchParams();
  const filters = filtersFromParams(params);
  const { questions, modules, progressMap, isLoading, error, refetch } = useLearningData();

  const updateProgress = useUpdateProgress();
  const bulkStatus = useBulkStatus();
  const saveQuestion = useSaveQuestion();
  const deleteQuestions = useDeleteQuestions();

  const [selected, setSelected] = useState<Set<ID>>(new Set());
  const [dialog, setDialog] = useState<Dialog>(null);

  if (isLoading) return <Loading label="Loading questions…" />;
  if (error) return <ErrorState error={error} onRetry={refetch} />;

  const visible = filterQuestions(questions, progressMap, filters);
  // Only act on selected rows that are still visible, so a hidden row is never changed by accident.
  const selectedIds = visible.filter((q) => selected.has(q.id)).map((q) => q.id);
  const setFilters = (next: Filters) => setParams(filtersToParams(next), { replace: true });

  const toggle = (id: ID) =>
    setSelected((prev) => {
      const next = new Set(prev);
      if (!next.delete(id)) next.add(id);
      return next;
    });

  async function run<T>(action: Promise<T>, success: string) {
    try {
      await action;
      toast.success(success);
    } catch (e) {
      toast.error(e);
    }
  }

  const bulkMark = (status: ProgressStatus) =>
    run(bulkStatus.mutateAsync({ ids: selectedIds, status }), `Marked ${selectedIds.length} as ${status === "solved" ? "solved" : "unsolved"}.`).then(() =>
      setSelected(new Set()),
    );

  async function confirmDelete(ids: ID[]) {
    await run(deleteQuestions.mutateAsync(ids), ids.length === 1 ? "Question deleted." : `${ids.length} questions deleted.`);
    setSelected(new Set());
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
        <div className="alert alert-secondary d-flex flex-wrap align-items-center gap-2 py-2" role="region" aria-label="Bulk actions">
          <strong className="me-2">{selectedIds.length} selected</strong>
          <Button size="sm" onClick={() => bulkMark("solved")} disabled={bulkStatus.isPending}>Mark solved</Button>
          <Button size="sm" variant="outline-secondary" onClick={() => bulkMark("todo")} disabled={bulkStatus.isPending}>Mark unsolved</Button>
          {isAdmin && (
            <Button size="sm" variant="outline-danger" onClick={() => setDialog({ kind: "delete", ids: selectedIds, label: `${selectedIds.length} questions` })}>
              Delete
            </Button>
          )}
        </div>
      )}

      {visible.length === 0 ? (
        <EmptyState icon="search" title="No questions match" action={<Button variant="outline-primary" onClick={() => setFilters({ ...filters, search: "", moduleId: "", difficulty: "", bookmarkedOnly: false })}>Clear filters</Button>}>
          Try a different search or filter.
        </EmptyState>
      ) : (
        <QuestionTable
          questions={visible}
          modules={modules}
          progress={progressMap}
          selected={selected}
          isAdmin={isAdmin}
          onToggleSelect={toggle}
          onToggleAll={(checked) => setSelected(checked ? new Set(visible.map((q) => q.id)) : new Set())}
          onStatus={(id, status) => updateProgress.mutate({ itemId: id, patch: { status } }, { onError: toast.error })}
          onBookmark={(id, bookmarked) => updateProgress.mutate({ itemId: id, patch: { bookmarked } }, { onError: toast.error })}
          onNote={(question) => setDialog({ kind: "note", question })}
          onEdit={(question) => setDialog({ kind: "edit", question })}
          onDelete={(question) => setDialog({ kind: "delete", ids: [question.id], label: `"${question.title}"` })}
        />
      )}

      {(dialog?.kind === "add" || dialog?.kind === "edit") && (
        <QuestionFormModal
          question={dialog.kind === "edit" ? dialog.question : undefined}
          modules={modules}
          saving={saveQuestion.isPending}
          onClose={() => setDialog(null)}
          onSubmit={async (input) => {
            await run(
              saveQuestion.mutateAsync({ id: dialog.kind === "edit" ? dialog.question.id : undefined, input }),
              dialog.kind === "edit" ? "Question updated." : "Question added.",
            );
            setDialog(null);
          }}
        />
      )}

      {dialog?.kind === "note" && (
        <NoteModal
          title={dialog.question.title}
          initialNote={progressMap.get(dialog.question.id)?.note ?? ""}
          onClose={() => setDialog(null)}
          onSave={(note) => {
            updateProgress.mutate({ itemId: dialog.question.id, patch: { note } }, { onError: toast.error });
            setDialog(null);
          }}
        />
      )}

      <ConfirmDialog
        show={dialog?.kind === "delete"}
        title="Delete question?"
        busy={deleteQuestions.isPending}
        onCancel={() => setDialog(null)}
        onConfirm={() => dialog?.kind === "delete" && confirmDelete(dialog.ids)}
      >
        {dialog?.kind === "delete" && <>This permanently deletes {dialog.label} and everyone&apos;s progress on it.</>}
      </ConfirmDialog>
    </>
  );
}
