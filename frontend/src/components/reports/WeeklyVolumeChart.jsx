import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { formatShortDate } from '../../utils/format';

export const WeeklyVolumeChart = ({ weeks }) => {
  const data = weeks.map((w) => ({ ...w, label: formatShortDate(w.week_start) }));
  return (
    <div className="card p-6" data-testid="weekly-volume-chart">
      <h3 className="text-base font-bold md:text-lg">Weekly Prediction Volume</h3>
      <p className="text-xs text-ink-faint">Last 5 weeks, by week start</p>
      <div className="mt-6 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ left: -18, right: 8 }}>
            <CartesianGrid vertical={false} stroke="rgb(var(--line))" />
            <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'rgb(var(--ink-faint))' }} />
            <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={{ fontSize: 12, fill: 'rgb(var(--ink-faint))' }} />
            <Tooltip cursor={{ fill: 'rgb(var(--brand-50))' }} contentStyle={{ background: 'rgb(var(--surface))', border: '1px solid rgb(var(--line))', borderRadius: 8, color: 'rgb(var(--ink))' }} formatter={(v) => [v, 'Predictions']} labelFormatter={(l, p) => (p?.[0] ? `${p[0].payload.week_start} → ${p[0].payload.week_end}` : l)} />
            <Bar dataKey="total" fill="#6D4AFF" radius={[6, 6, 0, 0]} maxBarSize={48} isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};

export default WeeklyVolumeChart;
