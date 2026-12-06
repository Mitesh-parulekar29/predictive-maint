import { formatNumber, formatTemp } from '../../utils/format';

const ROWS = [
  { key: 'low', label: 'Healthy', color: 'bg-healthy' },
  { key: 'medium', label: 'At Risk', color: 'bg-brand-500' },
  { key: 'high', label: 'Critical', color: 'bg-critical' },
];

export const HealthCategoryBars = ({ breakdown, total }) => (
  <div className="card p-6" data-testid="health-category-bars">
    <h3 className="text-base font-bold md:text-lg">Results by Health Category</h3>
    <p className="text-xs text-ink-faint">Share of all predictions in the period</p>
    <ul className="mt-6 space-y-5">
      {ROWS.map((r) => {
        const count = breakdown[r.key] || 0;
        const pct = total ? Math.round((count / total) * 1000) / 10 : 0;
        return (
          <li key={r.key}>
            <div className="flex justify-between text-sm">
              <span className="font-semibold text-ink">{r.label}</span>
              <span className="text-ink-soft" data-testid={`category-${r.key}`}>{count} · {pct}%</span>
            </div>
            <div className="mt-2 h-2 rounded-full bg-canvas" role="progressbar" aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100} aria-label={`${r.label} share`}>
              <div className={`h-2 rounded-full ${r.color}`} style={{ width: `${pct}%` }} />
            </div>
          </li>
        );
      })}
    </ul>
  </div>
);

export const SensorAverages = ({ averages, unit }) => {
  const items = [
    { label: 'Avg Temperature', value: averages.temperature_c === null ? '—' : formatTemp(averages.temperature_c, unit), testId: 'avg-temperature' },
    { label: 'Avg Operational Hours', value: averages.operational_hours === null ? '—' : `${formatNumber(averages.operational_hours)} h`, testId: 'avg-hours' },
    { label: 'Avg Vibration', value: averages.vibration_mms === null ? '—' : `${formatNumber(averages.vibration_mms, 2)} mm/s`, testId: 'avg-vibration' },
  ];
  return (
    <div className="grid gap-4 sm:grid-cols-3" data-testid="sensor-averages">
      {items.map((i) => (
        <div key={i.label} className="card p-5">
          <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">{i.label}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight" data-testid={i.testId}>{i.value}</p>
        </div>
      ))}
    </div>
  );
};

export default HealthCategoryBars;
