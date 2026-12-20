import { Button } from "react-bootstrap";
import type { ProgressStatus } from "@/types";

interface Props {
  count: number;
  isAdmin: boolean;
  busy: boolean;
  onMark(status: ProgressStatus): void;
  onDelete(): void;
}

/** Appears when rows are selected. Delete is admin only. */
export function BulkActionBar({ count, isAdmin, busy, onMark, onDelete }: Props) {
  return (
    <div className="alert alert-secondary d-flex flex-wrap align-items-center gap-2 py-2" role="region" aria-label="Bulk actions">
      <strong className="me-2">{count} selected</strong>
      <Button size="sm" onClick={() => onMark("solved")} disabled={busy}>
        Mark solved
      </Button>
      <Button size="sm" variant="outline-secondary" onClick={() => onMark("todo")} disabled={busy}>
        Mark unsolved
      </Button>
      {isAdmin && (
        <Button size="sm" variant="outline-danger" onClick={onDelete}>
          Delete
        </Button>
      )}
    </div>
  );
}
