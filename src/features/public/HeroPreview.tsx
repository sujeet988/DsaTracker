/** A small static picture of the roadmap, so visitors see the product. Not live data. */
const SAMPLE = [
  { name: "Arrays & Hashing", done: 2, total: 2 },
  { name: "Two Pointers", done: 1, total: 2 },
  { name: "Sliding Window", done: 0, total: 2 },
];

export function HeroPreview() {
  return (
    <div className="card card-body shadow-sm text-start" aria-hidden="true">
      <div className="small text-body-secondary mb-2">Your roadmap</div>
      {SAMPLE.map((s, i) => (
        <div key={s.name} className="d-flex align-items-center gap-3 mb-3">
          <span className="avatar" style={{ width: 32, height: 32 }}>{i + 1}</span>
          <div className="flex-grow-1">
            <div className="d-flex justify-content-between small fw-semibold">
              <span>{s.name}</span>
              <span className="text-body-secondary">{s.done}/{s.total}</span>
            </div>
            <div className="progress" style={{ height: 6 }}>
              <div className="progress-bar" style={{ width: `${(s.done / s.total) * 100}%` }} />
            </div>
          </div>
        </div>
      ))}
      <div className="small text-body-secondary">
        <i className="bi bi-fire text-warning" /> 5 day streak
      </div>
    </div>
  );
}
