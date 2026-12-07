import { useEffect, useRef, useState } from 'react';
import { AlertTriangle, Activity, ChevronDown } from 'lucide-react';
import { FormField } from '../common/FormField';
import { SelectField } from '../common/SelectField';
import { Button } from '../common/Button';
import { round, toCelsius, toDisplayTemp } from '../../utils/format';
import {
  HISTORY_FIELDS,
  MACHINE_TYPES,
  OPTIONAL_FIELDS,
  SENSOR_FIELDS,
  buildPayload,
  fieldUnit,
  typeLabel,
  validateNumber,
} from '../../utils/predictionFields';

const emptyValues = () => Object.fromEntries([...SENSOR_FIELDS, ...HISTORY_FIELDS, ...OPTIONAL_FIELDS].map((f) => [f.key, '']));

const rangeHelper = (field, unit, knownRanges) => {
  const u = fieldUnit(field, unit);
  const r = knownRanges[field.key];
  const base = u ? `Unit: ${u}` : '';
  if (!r) return base || undefined;
  const lo = field.kind === 'temp' ? round(toDisplayTemp(r.min, unit), 2) : r.min;
  const hi = field.kind === 'temp' ? round(toDisplayTemp(r.max, unit), 2) : r.max;
  return `${base ? `${base} · ` : ''}Training range ${lo} to ${hi}${u ? ` ${u}` : ''}`;
};

const FieldGrid = ({ fields, values, errors, unit, knownRanges, onChange }) => (
  <div className="grid gap-5 sm:grid-cols-2">
    {fields.map((f) => (
      <FormField
        key={f.key}
        id={f.key}
        label={`${f.label}${fieldUnit(f, unit) ? ` (${fieldUnit(f, unit)})` : ''}`}
        inputMode="decimal"
        value={values[f.key]}
        onChange={(e) => onChange(f.key, e.target.value)}
        error={errors[f.key]}
        helper={rangeHelper(f, unit, knownRanges)}
      />
    ))}
  </div>
);

const Section = ({ title, children }) => (
  <fieldset className="space-y-5">
    <legend className="text-xs font-bold uppercase tracking-[0.14em] text-ink-faint">{title}</legend>
    {children}
  </fieldset>
);

const useTempUnitSync = (unit, setValues) => {
  const prev = useRef(unit);
  useEffect(() => {
    if (prev.current === unit) return;
    const from = prev.current;
    prev.current = unit;
    setValues((v) => {
      const raw = String(v.Temperature_C).trim();
      if (raw === '' || !Number.isFinite(Number(raw))) return v;
      return { ...v, Temperature_C: String(round(toDisplayTemp(toCelsius(raw, from), unit), 2)) };
    });
  }, [unit, setValues]);
};

export const PredictionForm = ({ initialMachineId = '', machines, unit, knownRanges, loading, apiErrors, onSubmit, onDirty }) => {
  const [machineId, setMachineId] = useState(initialMachineId);
  const [machineType, setMachineType] = useState('');
  const [supervision, setSupervision] = useState('true');
  const [values, setValues] = useState(emptyValues);
  const [errors, setErrors] = useState({});
  const [showOptional, setShowOptional] = useState(false);
  useTempUnitSync(unit, setValues);

  useEffect(() => {
    const match = machines.find((m) => m.machine_id === initialMachineId);
    if (match?.machine_type) setMachineType((t) => t || match.machine_type);
  }, [machines, initialMachineId]);

  const onChange = (key, v) => {
    onDirty();
    setValues((s) => ({ ...s, [key]: v }));
  };

  const onMachineId = (v) => {
    onDirty();
    setMachineId(v);
    const match = machines.find((m) => m.machine_id === v.trim());
    if (match?.machine_type) setMachineType(match.machine_type);
  };

  const submit = (e) => {
    e.preventDefault();
    const errs = {};
    if (!machineType) errs.Machine_Type = 'Choose a machine type.';
    [...SENSOR_FIELDS, ...HISTORY_FIELDS, ...OPTIONAL_FIELDS].forEach((f) => {
      const msg = validateNumber(f, values[f.key], unit);
      if (msg) errs[f.key] = msg;
    });
    setErrors(errs);
    if (Object.keys(errs).length) {
      if (OPTIONAL_FIELDS.some((f) => errs[f.key])) setShowOptional(true);
      return;
    }
    onSubmit(buildPayload({ machine_id: machineId, Machine_Type: machineType, AI_Supervision: supervision === 'true', values }, unit));
  };

  const typeOptions = [{ value: '', label: 'Select a type', disabled: true }, ...MACHINE_TYPES.map((t) => ({ value: t, label: typeLabel(t) }))];

  return (
    <form onSubmit={submit} noValidate className="card space-y-8 p-6 sm:p-8" data-testid="prediction-form">
      <Section title="Machine">
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <FormField
              id="machine_id"
              label="Machine ID (optional)"
              list="registered-machines"
              placeholder="e.g. M-104"
              className="[&_input]:font-mono"
              value={machineId}
              onChange={(e) => onMachineId(e.target.value)}
              helper={machines.length ? 'Pick a registered machine to fill its type.' : 'Left blank, the API saves it as UNASSIGNED.'}
            />
            <datalist id="registered-machines">
              {machines.map((m) => (
                <option key={m.id} value={m.machine_id}>{m.name}</option>
              ))}
            </datalist>
          </div>
          <SelectField id="Machine_Type" label="Machine type" options={typeOptions} value={machineType} onChange={(e) => { onDirty(); setMachineType(e.target.value); }} error={errors.Machine_Type} />
          <SelectField
            id="AI_Supervision"
            label="AI supervision"
            options={[{ value: 'true', label: 'Yes, supervised' }, { value: 'false', label: 'No' }]}
            value={supervision}
            onChange={(e) => { onDirty(); setSupervision(e.target.value); }}
          />
        </div>
      </Section>
      <Section title="Sensor readings">
        <FieldGrid fields={SENSOR_FIELDS} values={values} errors={errors} unit={unit} knownRanges={knownRanges} onChange={onChange} />
      </Section>
      <Section title="Usage and service history">
        <FieldGrid fields={HISTORY_FIELDS} values={values} errors={errors} unit={unit} knownRanges={knownRanges} onChange={onChange} />
      </Section>
      <div>
        <button
          type="button"
          aria-expanded={showOptional}
          onClick={() => setShowOptional((s) => !s)}
          data-testid="toggle-optional-sensors-btn"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700"
        >
          <ChevronDown className={`h-4 w-4 transition-transform duration-150 ${showOptional ? 'rotate-180' : ''}`} aria-hidden="true" />
          Optional sensors (only some machine types have them)
        </button>
        {showOptional && (
          <div className="mt-5">
            <FieldGrid fields={OPTIONAL_FIELDS} values={values} errors={errors} unit={unit} knownRanges={knownRanges} onChange={onChange} />
          </div>
        )}
      </div>
      {apiErrors.length > 0 && (
        <div role="alert" data-testid="prediction-api-errors" className="rounded-lg border border-risk/30 bg-risk-soft px-4 py-3 text-sm text-risk">
          <p className="flex items-center gap-2 font-semibold">
            <AlertTriangle className="h-4 w-4" aria-hidden="true" /> The API did not accept these values (temperatures in °C):
          </p>
          <ul className="mt-2 list-disc space-y-1 pl-6">
            {apiErrors.map((m) => (
              <li key={m}>{m}</li>
            ))}
          </ul>
        </div>
      )}
      <div className="flex flex-col gap-3 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-xs text-ink-faint">Training ranges appear under a field once a prediction flags it.</p>
        <Button type="submit" size="lg" icon={Activity} loading={loading} data-testid="predict-submit-btn">
          {loading ? 'Predicting…' : 'Predict Failure'}
        </Button>
      </div>
    </form>
  );
};

export default PredictionForm;
