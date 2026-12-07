import { useUnits } from '../../context/UnitContext';

const OPTIONS = [
  { value: 'C', label: '°C' },
  { value: 'K', label: 'K' },
];

export const UnitToggle = () => {
  const { unit, setUnit, saving, ready, error } = useUnits();
  return (
    <div className="relative">
    <div
      role="radiogroup"
      aria-label="Temperature unit"
      data-testid="unit-toggle"
      className="flex items-center rounded-full border border-line bg-canvas p-0.5"
    >
      {OPTIONS.map((o) => (
        <button
          key={o.value}
          type="button"
          role="radio"
          aria-checked={unit === o.value}
          disabled={!ready || saving}
          title={!ready ? 'Loading your settings' : undefined}
          onClick={() => unit !== o.value && setUnit(o.value).catch(() => {})}
          data-testid={`unit-toggle-${o.value}`}
          className={`min-w-[38px] rounded-full px-2.5 py-1 text-xs font-bold transition-colors duration-150 disabled:cursor-not-allowed ${
            unit === o.value ? 'bg-surface text-brand-600 shadow-sm' : 'text-ink-soft hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
    {error && (
      <p role="alert" data-testid="unit-toggle-error" className="absolute right-0 top-10 w-56 rounded-lg border border-critical/20 bg-critical-soft px-3 py-2 text-xs font-medium text-critical shadow-pop">
        {error}
      </p>
    )}
    </div>
  );
};

export default UnitToggle;
