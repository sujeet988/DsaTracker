import { Button, Modal, Spinner } from "react-bootstrap";
import type { ReactNode } from "react";

interface Props {
  show: boolean;
  title: string;
  children: ReactNode;
  confirmLabel?: string;
  variant?: "danger" | "primary";
  busy?: boolean;
  onConfirm(): void;
  onCancel(): void;
}

/** In-page confirmation. Use instead of window.confirm. */
export function ConfirmDialog({
  show,
  title,
  children,
  confirmLabel = "Delete",
  variant = "danger",
  busy,
  onConfirm,
  onCancel,
}: Props) {
  return (
    <Modal show={show} onHide={onCancel} centered aria-labelledby="confirm-title">
      <Modal.Header closeButton>
        <Modal.Title id="confirm-title" as="h2" className="h5">
          {title}
        </Modal.Title>
      </Modal.Header>
      <Modal.Body>{children}</Modal.Body>
      <Modal.Footer>
        <Button variant="outline-secondary" onClick={onCancel} disabled={busy}>
          Cancel
        </Button>
        <Button variant={variant} onClick={onConfirm} disabled={busy}>
          {busy && <Spinner size="sm" className="me-2" aria-hidden="true" />}
          {confirmLabel}
        </Button>
      </Modal.Footer>
    </Modal>
  );
}
