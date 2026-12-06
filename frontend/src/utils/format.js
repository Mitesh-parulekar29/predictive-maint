export const KELVIN_OFFSET = 273.15;

export const unitSymbol = (unit) => (unit === 'K' ? 'K' : '°C');

export const toDisplayTemp = (celsius, unit) => {
  if (celsius === null || celsius === undefined || celsius === '') return null;
  const n = Number(celsius);
  return unit === 'K' ? n + KELVIN_OFFSET : n;
};

export const toCelsius = (value, unit) => (unit === 'K' ? Number(value) - KELVIN_OFFSET : Number(value));

export const round = (n, digits = 2) => Math.round(Number(n) * 10 ** digits) / 10 ** digits;

export const formatTemp = (celsius, unit, digits = 1) => {
  const v = toDisplayTemp(celsius, unit);
  return v === null ? '—' : `${v.toFixed(digits)} ${unitSymbol(unit)}`;
};

export const formatPct = (v, digits = 2) => (v === null || v === undefined ? '—' : `${Number(v).toFixed(digits)}%`);

export const formatNumber = (v, digits = 0) =>
  v === null || v === undefined ? '—' : Number(v).toLocaleString(undefined, { maximumFractionDigits: digits });

export const formatDateTime = (iso) =>
  iso ? new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' }) : '—';

export const formatShortDate = (iso) =>
  iso ? new Date(`${iso}T00:00:00`).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : '';

const UNITS = [
  ['year', 31536000],
  ['month', 2592000],
  ['week', 604800],
  ['day', 86400],
  ['hour', 3600],
  ['minute', 60],
];

export const relativeTime = (iso) => {
  if (!iso) return '—';
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  if (s < 45) return 'just now';
  const rtf = new Intl.RelativeTimeFormat(undefined, { numeric: 'auto' });
  const found = UNITS.find(([, sec]) => s >= sec);
  return found ? rtf.format(-Math.round(s / found[1]), found[0]) : 'just now';
};

export const downloadBlob = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};

export const filenameFromHeaders = (headers, fallback) => {
  const match = /filename="?([^";]+)"?/i.exec(headers?.['content-disposition'] || '');
  return match ? match[1] : fallback;
};
