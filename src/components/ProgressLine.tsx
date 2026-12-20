import { ProgressBar } from "react-bootstrap";

export function ProgressLine({ solved, total, label }: { solved: number; total: number; label: string }) {
  const pct = total ? Math.round((solved / total) * 100) : 0;
  return (
    <ProgressBar
      now={pct}
      style={{ height: 8 }}
      aria-label={`${label}: ${solved} of ${total} solved`}
      variant="primary"
    />
  );
}
