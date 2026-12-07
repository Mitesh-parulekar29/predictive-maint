const STYLES = {
  Critical: { pill: 'bg-critical-soft text-critical border-critical/30', dot: 'bg-critical' },
  'At Risk': { pill: 'bg-risk-soft text-risk border-risk/30', dot: 'bg-risk' },
  Healthy: { pill: 'bg-healthy-soft text-healthy border-healthy/30', dot: 'bg-healthy' },
};

const RISK_TO_STATUS = { HIGH: 'Critical', MEDIUM: 'At Risk', LOW: 'Healthy' };
export const RISK_LABEL = { HIGH: 'High', MEDIUM: 'Moderate', LOW: 'Low' };

export const statusFromRisk = (risk) => RISK_TO_STATUS[risk];

export const StatusBadge = ({ status, label, testId }) => {
  const style = STYLES[status] || { pill: 'bg-surface-2 text-ink-soft border-line', dot: 'bg-ink-faint' };
  return (
    <span
      data-testid={testId}
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${style.pill}`}
    >
      <span className={`led !h-1.5 !w-1.5 ${style.dot}`} aria-hidden="true" />
      {label || status}
    </span>
  );
};

export default StatusBadge;
