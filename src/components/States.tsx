import type { ReactNode } from "react";
import { Button, Placeholder, Spinner } from "react-bootstrap";

export function Loading({ label = "Loading…" }: { label?: string }) {
  return (
    <div className="d-flex align-items-center gap-2 text-body-secondary py-5 justify-content-center" role="status">
      <Spinner animation="border" size="sm" aria-hidden="true" />
      <span>{label}</span>
    </div>
  );
}

export function CardSkeleton({ lines = 3 }: { lines?: number }) {
  return (
    <div className="card card-body" aria-hidden="true">
      <Placeholder as="div" animation="glow">
        {Array.from({ length: lines }, (_, i) => (
          <Placeholder key={i} xs={i === 0 ? 6 : 10} className="mb-2 d-block" />
        ))}
      </Placeholder>
    </div>
  );
}

export function EmptyState({
  icon = "inbox",
  title,
  children,
  action,
}: {
  icon?: string;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
}) {
  return (
    <div className="text-center py-5 px-3">
      <i className={`bi bi-${icon} fs-1 text-body-secondary`} aria-hidden="true" />
      <h2 className="h5 mt-3">{title}</h2>
      {children && <p className="text-body-secondary mb-3">{children}</p>}
      {action}
    </div>
  );
}

export function ErrorState({ error, onRetry }: { error: unknown; onRetry?: () => void }) {
  const message = error instanceof Error ? error.message : "Something went wrong.";
  return (
    <div className="alert alert-danger d-flex flex-wrap align-items-center gap-3" role="alert">
      <i className="bi bi-exclamation-triangle-fill" aria-hidden="true" />
      <span className="flex-grow-1">
        <strong>Could not load this.</strong> {message}
      </span>
      {onRetry && (
        <Button variant="outline-danger" size="sm" onClick={onRetry}>
          Try again
        </Button>
      )}
    </div>
  );
}
