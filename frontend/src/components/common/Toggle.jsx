export const Toggle = ({ id, label, description, checked, disabled, disabledReason, onChange }) => (
  <div className="flex items-start justify-between gap-6 py-4">
    <div>
      <label htmlFor={id} className="text-sm font-semibold text-ink">{label}</label>
      {description && <p className="mt-0.5 text-xs text-ink-soft">{description}</p>}
      {disabled && disabledReason && (
        <p className="mt-1 text-xs font-medium text-risk" data-testid={`${id}-disabled-reason`}>{disabledReason}</p>
      )}
    </div>
    <button
      id={id}
      type="button"
      role="switch"
      aria-checked={checked}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      data-testid={`${id}-switch`}
      className={`relative mt-0.5 h-6 w-11 shrink-0 rounded-full transition-colors duration-150 disabled:cursor-not-allowed disabled:opacity-50 ${
        checked ? 'bg-brand-500' : 'bg-line'
      }`}
    >
      <span
        className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-transform duration-150 ${
          checked ? 'translate-x-[22px]' : 'translate-x-0.5'
        }`}
        aria-hidden="true"
      />
    </button>
  </div>
);

export default Toggle;
