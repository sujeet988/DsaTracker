import type { ActivityDay } from "@/core/stats";

function level(count: number): 0 | 1 | 2 | 3 {
  if (count === 0) return 0;
  if (count === 1) return 1;
  if (count === 2) return 2;
  return 3;
}

export function ActivityGrid({ weeks }: { weeks: ActivityDay[][] }) {
  const total = weeks.flat().reduce((sum, d) => sum + d.count, 0);
  return (
    <div>
      <div className="activity-grid" role="img" aria-label={`Activity over the last ${weeks.length} weeks: ${total} solved`}>
        {weeks.flatMap((week) =>
          week.map((day) => (
            <div
              key={day.date}
              className="activity-cell"
              data-level={level(day.count)}
              data-future={day.future}
              title={day.future ? "" : `${day.date}: ${day.count} solved`}
            />
          )),
        )}
      </div>
      <div className="d-flex align-items-center gap-1 mt-2 small text-body-secondary" aria-hidden="true">
        Less
        {[0, 1, 2, 3].map((l) => (
          <span key={l} className="activity-cell" data-level={l} />
        ))}
        More
      </div>
    </div>
  );
}
