import { round, toCelsius, toDisplayTemp, unitSymbol } from './format';

// Accepted values of Machine_Type, as defined in backend/app/utils/validators.py (API contract).
export const MACHINE_TYPES = [
  '3D_Printer', 'AGV', 'Automated_Screwdriver', 'Boiler', 'CMM', 'CNC_Lathe',
  'CNC_Mill', 'Carton_Former', 'Compressor', 'Conveyor_Belt', 'Crane', 'Dryer',
  'Forklift_Electric', 'Furnace', 'Grinder', 'Heat_Exchanger', 'Hydraulic_Press',
  'Industrial_Chiller', 'Injection_Molder', 'Labeler', 'Laser_Cutter', 'Mixer',
  'Palletizer', 'Pick_and_Place', 'Press_Brake', 'Pump', 'Robot_Arm',
  'Shrink_Wrapper', 'Shuttle_System', 'Vacuum_Packer', 'Valve_Controller',
  'Vision_System', 'XRay_Inspector',
];

export const typeLabel = (t) => (t ? t.replaceAll('_', ' ') : '—');

export const SENSOR_FIELDS = [
  { key: 'Temperature_C', label: 'Temperature', kind: 'temp' },
  { key: 'Vibration_mms', label: 'Vibration', suffix: 'mm/s' },
  { key: 'Sound_dB', label: 'Sound level', suffix: 'dB' },
  { key: 'Power_Consumption_kW', label: 'Power consumption', suffix: 'kW' },
  { key: 'Oil_Level_pct', label: 'Oil level', suffix: '%' },
  { key: 'Coolant_Level_pct', label: 'Coolant level', suffix: '%' },
];

export const HISTORY_FIELDS = [
  { key: 'Installation_Year', label: 'Installation year', integer: true },
  { key: 'Operational_Hours', label: 'Operational hours', suffix: 'h' },
  { key: 'Last_Maintenance_Days_Ago', label: 'Days since last maintenance', suffix: 'days', integer: true },
  { key: 'Maintenance_History_Count', label: 'Past maintenance count', integer: true },
  { key: 'Failure_History_Count', label: 'Past failure count', integer: true },
  { key: 'Error_Codes_Last_30_Days', label: 'Error codes (last 30 days)', integer: true },
  { key: 'AI_Override_Events', label: 'AI override events', integer: true },
];

export const OPTIONAL_FIELDS = [
  { key: 'Laser_Intensity', label: 'Laser intensity', optional: true },
  { key: 'Hydraulic_Pressure_bar', label: 'Hydraulic pressure', suffix: 'bar', optional: true },
  { key: 'Coolant_Flow_L_min', label: 'Coolant flow', suffix: 'L/min', optional: true },
  { key: 'Heat_Index', label: 'Heat index', optional: true },
];

export const REQUIRED_NUMERIC = [...SENSOR_FIELDS, ...HISTORY_FIELDS];
export const ALL_NUMERIC = [...REQUIRED_NUMERIC, ...OPTIONAL_FIELDS];
export const FIELD_BY_KEY = Object.fromEntries(ALL_NUMERIC.map((f) => [f.key, f]));

export const featureLabel = (feature) => {
  if (feature?.startsWith('Machine_Type_')) return `Machine type (${typeLabel(feature.slice(13))})`;
  if (feature === 'AI_Supervision') return 'AI supervision';
  if (feature === 'Machine_Type') return 'Machine type';
  return FIELD_BY_KEY[feature]?.label || feature;
};

export const fieldUnit = (field, unit) => (field.kind === 'temp' ? unitSymbol(unit) : field.suffix || '');

export const formatFieldValue = (key, value, unit) => {
  if (value === null || value === undefined) return '—';
  if (key === 'AI_Supervision') return Number(value) ? 'Yes' : 'No';
  if (key === 'Machine_Type') return typeLabel(value);
  const field = FIELD_BY_KEY[key];
  if (!field) return String(value);
  const shown = field.kind === 'temp' ? round(toDisplayTemp(value, unit), 2) : Number(value);
  const u = fieldUnit(field, unit);
  return `${shown.toLocaleString(undefined, { maximumFractionDigits: 2, useGrouping: key !== 'Installation_Year' })}${u ? ` ${u}` : ''}`;
};

export const validateNumber = (field, raw, unit) => {
  const s = String(raw ?? '').trim();
  if (!s) return field.optional ? null : `${field.label} is required.`;
  const n = Number(s);
  if (!Number.isFinite(n)) return `${field.label} must be a number.`;
  const allowNegative = field.kind === 'temp' && unit === 'C';
  if (!allowNegative && n < 0) return `${field.label} cannot be negative.`;
  if (field.integer && !Number.isInteger(n)) return `${field.label} must be a whole number.`;
  return null;
};

export const toApiNumber = (field, raw, unit) =>
  field.kind === 'temp' ? round(toCelsius(raw, unit), 2) : Number(raw);

export const buildPayload = ({ machine_id, Machine_Type, AI_Supervision, values }, unit) => {
  const payload = { Machine_Type, AI_Supervision };
  if (machine_id?.trim()) payload.machine_id = machine_id.trim();
  ALL_NUMERIC.forEach((f) => {
    const raw = String(values[f.key] ?? '').trim();
    payload[f.key] = raw === '' ? null : toApiNumber(f, raw, unit);
  });
  return payload;
};

const INSPECTION_HINTS = {
  Temperature_C: 'Temperature: confirm cooling and ventilation are working as expected.',
  Vibration_mms: 'Vibration: check mounting, alignment and balance at the next inspection.',
  Sound_dB: 'Sound level: listen for unusual noise during a walk-around.',
  Power_Consumption_kW: 'Power draw: compare against this machine\u2019s normal load.',
  Oil_Level_pct: 'Lubrication: check the oil level and top up if it is low.',
  Coolant_Level_pct: 'Coolant: check the coolant level.',
  Coolant_Flow_L_min: 'Coolant flow: confirm flow is within the usual operating band.',
  Hydraulic_Pressure_bar: 'Hydraulics: compare pressure readings with normal operation.',
  Laser_Intensity: 'Laser: compare intensity with normal output.',
  Heat_Index: 'Heat index: review surrounding thermal conditions.',
  Last_Maintenance_Days_Ago: 'Service interval: check whether scheduled maintenance is overdue.',
  Operational_Hours: 'Run hours: review the service schedule for high-hour equipment.',
  Installation_Year: 'Equipment age: review the service plan for older equipment.',
  Maintenance_History_Count: 'Service history: review past maintenance records.',
  Failure_History_Count: 'Repair history: review previous failure records for this machine.',
  Error_Codes_Last_30_Days: 'Error log: review the recent error codes.',
  AI_Override_Events: 'Control overrides: review why overrides occurred.',
  AI_Supervision: 'Supervision mode: review how the machine is being supervised.',
};

export const inspectionHint = (feature) =>
  feature?.startsWith('Machine_Type_')
    ? 'Machine type: compare with recent screenings of similar equipment.'
    : INSPECTION_HINTS[feature];

export const MEANING = {
  HIGH: 'These readings closely resemble patterns that came before failures in the training data. Prioritise an inspection of this machine.',
  MEDIUM: 'Some readings resemble patterns seen before failures. Plan an inspection soon.',
  LOW: 'These readings look like machines that kept running normally. Continue routine monitoring.',
};
