import { Bar, BarChart, CartesianGrid, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import type { MonthTotal } from "@/core/stats";

export function MonthlyChart({ data, goal }: { data: MonthTotal[]; goal: number }) {
  const summary = data.map((m) => `${m.label}: ${m.solved}`).join(", ");
  return (
    <div>
      <div style={{ height: 220 }} role="img" aria-label={`Solved per month. ${summary}. Monthly goal: ${goal}.`}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -20 }}>
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="var(--bs-border-color)" />
            <XAxis dataKey="label" tick={{ fill: "var(--bs-secondary-color)", fontSize: 12 }} />
            <YAxis allowDecimals={false} tick={{ fill: "var(--bs-secondary-color)", fontSize: 12 }} />
            <Tooltip cursor={{ fill: "var(--bs-secondary-bg)" }} />
            <Bar dataKey="solved" name="Solved" fill="#0f766e" radius={[4, 4, 0, 0]} isAnimationActive={false} />
            <ReferenceLine y={goal} stroke="#b45309" strokeDasharray="4 4" label={{ value: `Goal ${goal}`, fill: "#b45309", fontSize: 12, position: "insideTopRight" }} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
