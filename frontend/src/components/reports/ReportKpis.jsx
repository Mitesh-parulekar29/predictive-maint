import { Activity, HeartPulse, OctagonAlert } from 'lucide-react';
import { formatNumber, formatPct } from '../../utils/format';

const Kpi = ({ label, value, sub, icon: Icon, tone, testId }) => (
  <div className="card p-6" data-testid={testId}>
    <div className="flex items-center justify-between">
      <p className="text-sm font-semibold text-ink-soft">{label}</p>
      <Icon className={`h-5 w-5 ${tone}`} aria-hidden="true" />
    </div>
    <p className={`mt-3 text-4xl font-extrabold tracking-tight ${tone}`} data-testid={`${testId}-value`}>{value}</p>
    <p className="mt-1 text-xs text-ink-faint">{sub}</p>
  </div>
);

export const ReportKpis = ({ summary }) => {
  const mh = summary.machine_health_statistics;
  return (
    <div className="grid gap-4 md:grid-cols-3">
      <Kpi label="Total Predictions" value={formatNumber(summary.total_predictions)} sub={`Last ${summary.period_days} days`} icon={Activity} tone="text-ink" testId="kpi-total-predictions" />
      <Kpi label="Failure Predictions" value={formatNumber(summary.failure_predictions)} sub="High-risk (Critical) results" icon={OctagonAlert} tone="text-critical" testId="kpi-failure-predictions" />
      <Kpi label="Machine Health Statistics" value={formatPct(mh.healthy_share_pct, 1)} sub={`${mh.healthy} of ${mh.total_machines} machines healthy on latest screening`} icon={HeartPulse} tone="text-healthy" testId="kpi-machine-health" />
    </div>
  );
};

export default ReportKpis;
