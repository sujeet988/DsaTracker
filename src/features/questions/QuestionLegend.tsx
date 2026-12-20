const ITEMS = [
  { label: "Easy", style: { background: "#22c55e" }, className: "legend-dot" },
  { label: "Medium", style: { background: "#f59e0b" }, className: "legend-dot" },
  { label: "Hard", style: { background: "#ef4444" }, className: "legend-dot" },
  { label: "Solved", style: undefined, className: "legend-dot legend-solved" },
];

/** Explains the row colors. Decorative, so hidden from screen readers (status is also in the table). */
export function QuestionLegend() {
  return (
    <div className="d-flex flex-wrap gap-3 small text-body-secondary" aria-hidden="true">
      {ITEMS.map((item) => (
        <span key={item.label}>
          <span className={item.className} style={item.style} /> {item.label}
        </span>
      ))}
    </div>
  );
}
