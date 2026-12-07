import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';

const SLICES = [
  { key: 'healthy', label: 'Healthy', color: '#16A34A' },
  { key: 'at_risk', label: 'At Risk', color: '#6D4AFF' },
  { key: 'critical', label: 'Critical', color: 'rgb(var(--ink-faint))' },
];

export const HealthChart = ({ counts }) => {
  const total = SLICES.reduce((s, x) => s + (counts?.[x.key] || 0), 0);
  const healthPct = total ? Math.round(((counts.healthy || 0) / total) * 1000) / 10 : 0;
  const data = SLICES.map((s) => ({ ...s, value: counts?.[s.key] || 0 }));

  return (
    <div className="card p-6" data-testid="health-chart">
      <h3 className="text-base font-bold md:text-lg">Machine Health Overview</h3>
      <p className="text-xs text-ink-faint">Latest result per monitored machine</p>
      {total === 0 ? (
        <p className="py-14 text-sm text-ink-soft" data-testid="health-chart-empty">No machine has been screened yet.</p>
      ) : (
        <>
          <div className="relative mx-auto mt-4 h-52 w-52">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={data} dataKey="value" nameKey="label" innerRadius="72%" outerRadius="100%" paddingAngle={2} stroke="none" isAnimationActive={false}>
                  {data.map((d) => (
                    <Cell key={d.key} fill={d.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v, n) => [v, n]} contentStyle={{ background: 'rgb(var(--surface))', border: '1px solid rgb(var(--line))', borderRadius: 8 }} itemStyle={{ color: 'rgb(var(--ink))' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-3xl font-extrabold tracking-tight" data-testid="health-chart-pct">{healthPct}%</span>
              <span className="text-xs font-semibold text-ink-faint">healthy</span>
            </div>
          </div>
          <ul className="mt-6 space-y-2.5">
            {data.map((d) => (
              <li key={d.key} className="flex items-center justify-between text-sm">
                <span className="flex items-center gap-2 text-ink-soft">
                  <span className="h-2.5 w-2.5 rounded-full" style={{ background: d.color }} aria-hidden="true" />
                  {d.label}
                </span>
                <span className="font-bold text-ink" data-testid={`health-legend-${d.key}`}>{d.value}</span>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
};

export default HealthChart;
