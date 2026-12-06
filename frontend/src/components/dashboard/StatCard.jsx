export const StatCard = ({ label, value, icon: Icon, tone = 'brand', hint, testId }) => {
  const tones = {
    brand: 'bg-brand-50 text-brand-600',
    healthy: 'bg-healthy-soft text-healthy',
    risk: 'bg-risk-soft text-risk',
    critical: 'bg-critical-soft text-critical',
  };
  return (
    <div className="card flex items-start justify-between gap-4 p-5 sm:p-6" data-testid={testId}>
      <div>
        <p className="text-sm font-semibold text-ink-soft">{label}</p>
        <p className="mt-2 text-3xl font-extrabold tracking-tight text-ink" data-testid={`${testId}-value`}>{value}</p>
        {hint && <p className="mt-1 text-xs text-ink-faint">{hint}</p>}
      </div>
      {Icon && (
        <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}>
          <Icon className="h-5 w-5" aria-hidden="true" />
        </div>
      )}
    </div>
  );
};

export default StatCard;
