const STYLES = {
  Critical: { pill: 'bg-critical-soft text-critical', dot: 'bg-critical' },
  'At Risk': { pill: 'bg-risk-soft text-risk', dot: 'bg-risk' },
  Healthy: { pill: 'bg-healthy-soft text-healthy', dot: 'bg-healthy' },
};

const RISK_TO_STATUS = { HIGH: 'Critical', MEDIUM: 'At Risk', LOW: 'Healthy' };
export const RISK_LABEL = { HIGH: 'High', MEDIUM: 'Moderate', LOW: 'Low' };

export const statusFromRisk = (risk) => RISK_TO_STATUS[risk];

export const StatusBadge = ({ status, label, testId }) => {
  const style = STYLES[status] || { pill: 'bg-slate-100 text-ink-soft', dot: 'bg-ink-faint' };
  return (
    <span
      data-testid={testId}
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${style.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${style.dot}`} aria-hidden="true" />
      {label || status}
    </span>
  );
};

export default StatusBadge;
