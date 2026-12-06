import { useUnits } from '../../context/UnitContext';

const OPTIONS = [
  { value: 'C', label: '°C' },
  { value: 'K', label: 'K' },
];

export const UnitToggle = () => {
  const { unit, setUnit, saving, ready } = useUnits();
  return (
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
            unit === o.value ? 'bg-white text-brand-600 shadow-sm' : 'text-ink-soft hover:text-ink'
          }`}
        >
          {o.label}
        </button>
      ))}
    </div>
  );
};

export default UnitToggle;
