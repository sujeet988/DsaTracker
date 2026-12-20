import { Button, Dropdown } from "react-bootstrap";
import type { ID, Module, ProgressStatus } from "@/types";

interface Props {
  count: number;
  isAdmin: boolean;
  busy: boolean;
  /** Patterns a question can be moved to (admin only). */
  modules: Module[];
  onMark(status: ProgressStatus): void;
  onMove(moduleId: ID): void;
  onDelete(): void;
}

/** Appears when rows are selected. Delete is admin only. */
export function BulkActionBar({ count, isAdmin, busy, modules, onMark, onMove, onDelete }: Props) {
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
        <>
          <Dropdown>
            <Dropdown.Toggle size="sm" variant="outline-secondary" disabled={busy}>
              Move to pattern
            </Dropdown.Toggle>
            <Dropdown.Menu>
              {modules.map((module) => (
                <Dropdown.Item key={module.id} as="button" onClick={() => onMove(module.id)}>
                  {module.title}
                </Dropdown.Item>
              ))}
            </Dropdown.Menu>
          </Dropdown>
          <Button size="sm" variant="outline-danger" onClick={onDelete}>
            Delete
          </Button>
        </>
      )}
    </div>
  );
}
