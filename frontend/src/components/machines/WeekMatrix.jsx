const RANK = { Critical: 3, 'At Risk': 2, Healthy: 1 };
const TILE = {
  Critical: 'border-critical/40 bg-critical-soft',
  'At Risk': 'border-risk/40 bg-risk-soft',
  Healthy: 'border-healthy/30 bg-healthy-soft',
};
const LED = { Critical: 'bg-critical text-critical', 'At Risk': 'bg-risk text-risk', Healthy: 'bg-healthy text-healthy' };

export const dayKey = (d) => {
  const x = new Date(d);
  return `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
};

export const lastSevenDays = () =>
  Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() - (6 - i));
    return d;
  });

export const summarizeDays = (days, checks) =>
  days.map((d) => {
    const key = dayKey(d);
    const list = checks.filter((c) => dayKey(c.created_at) === key);
    const worst = list.reduce((w, c) => (RANK[c.status] > (RANK[w] || 0) ? c.status : w), null);
    const peak = list.length ? Math.max(...list.map((c) => c.failure_probability)) : null;
    return { key, date: d, count: list.length, worst, peak };
  });

export const WeekMatrix = ({ summary, selected, onSelect }) => (
  <div className="grid grid-cols-7 gap-1.5 sm:gap-3" role="group" aria-label="Last 7 days" data-testid="week-matrix">
    {summary.map((s) => {
      const active = selected === s.key;
      return (
        <button
          key={s.key}
          type="button"
          aria-pressed={active}
          onClick={() => onSelect(active ? null : s.key)}
          aria-label={`${s.date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' })}: ${s.count} checks${s.worst ? `, worst ${s.worst}` : ''}`}
          data-testid={`week-day-${s.key}`}
          className={`flex flex-col items-center gap-1.5 rounded-lg border px-1 py-3 text-center transition-colors duration-150 sm:items-start sm:px-3.5 sm:text-left ${
            s.worst ? TILE[s.worst] : 'border-line bg-surface'
          } ${active ? 'ring-2 ring-brand-500 ring-offset-2 ring-offset-canvas' : 'hover:border-brand-200'}`}
        >
          <span className="text-[11px] font-semibold text-ink-soft sm:text-xs">
            <span className="sm:hidden">{s.date.toLocaleDateString(undefined, { weekday: 'narrow' })}</span>
            <span className="hidden sm:inline">{s.date.toLocaleDateString(undefined, { weekday: 'short', day: 'numeric' })}</span>
          </span>
          <span className={`led ${s.worst ? LED[s.worst] : 'bg-line text-line'}`} aria-hidden="true" />
          <span className="readout text-sm font-bold text-ink sm:text-lg">{s.count}</span>
          <span className="hidden text-[11px] text-ink-faint sm:block">{s.peak === null ? 'no checks' : `peak ${s.peak.toFixed(1)}%`}</span>
        </button>
      );
    })}
  </div>
);

export default WeekMatrix;
