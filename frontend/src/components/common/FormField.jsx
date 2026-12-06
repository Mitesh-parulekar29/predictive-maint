export const FormField = ({ id, label, error, helper, className = '', ...inputProps }) => (
  <div className={className}>
    <label htmlFor={id} className="field-label">
      {label}
    </label>
    <input
      id={id}
      name={id}
      aria-invalid={Boolean(error)}
      aria-describedby={error ? `${id}-error` : helper ? `${id}-helper` : undefined}
      className={`field-input ${error ? 'field-input-error' : ''}`}
      data-testid={`${id}-input`}
      {...inputProps}
    />
    {error ? (
      <p id={`${id}-error`} className="field-error" data-testid={`${id}-error`}>
        {error}
      </p>
    ) : (
      helper && (
        <p id={`${id}-helper`} className="mt-1.5 text-xs text-ink-faint">
          {helper}
        </p>
      )
    )}
  </div>
);

export default FormField;
