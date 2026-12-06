import { ChevronDown } from 'lucide-react';

export const SelectField = ({ id, label, error, helper, options, className = '', ...rest }) => (
  <div className={className}>
    {label && (
      <label htmlFor={id} className="field-label">
        {label}
      </label>
    )}
    <div className="relative">
      <select
        id={id}
        name={id}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : helper ? `${id}-helper` : undefined}
        className={`field-input appearance-none pr-9 ${error ? 'field-input-error' : ''}`}
        data-testid={`${id}-select`}
        {...rest}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value} disabled={o.disabled}>
            {o.label}
          </option>
        ))}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-soft" aria-hidden="true" />
    </div>
    {error ? (
      <p id={`${id}-error`} className="field-error" data-testid={`${id}-error`}>{error}</p>
    ) : (
      helper && <p id={`${id}-helper`} className="mt-1.5 text-xs text-ink-faint">{helper}</p>
    )}
  </div>
);

export default SelectField;
