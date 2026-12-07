import { CartesianGrid, Line, LineChart, ReferenceLine, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';

const AXIS = { fontSize: 11, fill: 'rgb(var(--ink-faint))' };

export const WeekTrendChart = ({ checks, thresholds }) => {
  const data = checks.map((c) => ({
    t: new Date(c.created_at).getTime(),
    p: c.failure_probability,
  }));
  return (
    <div className="card p-6" data-testid="week-trend-chart">
      <h3 className="text-base font-bold md:text-lg">Failure probability this week</h3>
      <p className="text-xs text-ink-faint">Each point is one saved check{thresholds ? '. Dashed lines mark the model\u2019s At Risk and Critical thresholds.' : '.'}</p>
      {data.length === 0 ? (
        <p className="py-12 text-sm text-ink-soft" data-testid="week-trend-empty">No checks in the last 7 days.</p>
      ) : (
        <div className="mt-5 h-60">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} margin={{ left: -16, right: 12, top: 8 }}>
              <CartesianGrid vertical={false} stroke="rgb(var(--line))" />
              <XAxis dataKey="t" type="number" scale="time" domain={['dataMin', 'dataMax']} tickFormatter={(t) => new Date(t).toLocaleDateString(undefined, { weekday: 'short' })} tick={AXIS} tickLine={false} axisLine={false} />
              <YAxis domain={[0, 100]} tickFormatter={(v) => `${v}%`} tick={AXIS} tickLine={false} axisLine={false} />
              {thresholds && <ReferenceLine y={thresholds.medium * 100} stroke="rgb(var(--risk))" strokeDasharray="4 4" />}
              {thresholds && <ReferenceLine y={thresholds.high * 100} stroke="rgb(var(--critical))" strokeDasharray="4 4" />}
              <Tooltip
                contentStyle={{ background: 'rgb(var(--surface))', border: '1px solid rgb(var(--line))', borderRadius: 8, color: 'rgb(var(--ink))' }}
                labelFormatter={(t) => new Date(t).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })}
                formatter={(v) => [`${Number(v).toFixed(2)}%`, 'Failure probability']}
              />
              <Line type="monotone" dataKey="p" stroke="#6D4AFF" strokeWidth={2} dot={{ r: 3, fill: '#6D4AFF' }} isAnimationActive={false} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </div>
  );
};

export default WeekTrendChart;
