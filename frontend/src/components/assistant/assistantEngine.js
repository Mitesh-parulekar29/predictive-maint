import { MACHINE_TYPES, OPTIONAL_FIELDS, REQUIRED_NUMERIC, featureLabel, typeLabel, validateNumber } from '../../utils/predictionFields';
import { formatPct, relativeTime, round, toCelsius, unitSymbol } from '../../utils/format';
import { RISK_LABEL } from '../common/StatusBadge';
import { listHistory } from '../../services/historyService';
import { getDashboard } from '../../services/dashboardService';
import { listAlerts } from '../../services/alertService';

export const STEPS = [
  { key: 'machine_id', label: 'Machine ID' },
  { key: 'Machine_Type', label: 'Machine type' },
  { key: 'AI_Supervision', label: 'AI supervision' },
  ...REQUIRED_NUMERIC.map((f) => ({ key: f.key, label: f.label, field: f })),
];

export const promptFor = (step, unit) => {
  if (step.key === 'machine_id') return 'What is the machine ID? Type "skip" to leave it unassigned.';
  if (step.key === 'Machine_Type') return 'Which machine type is it? For example Mixer, CNC Lathe or Pump.';
  if (step.key === 'AI_Supervision') return 'Is the machine running under AI supervision? Answer yes or no.';
  const f = step.field;
  if (f.kind === 'temp') return `What is the current temperature? Answer in °C or K, e.g. "72 C" or "345 K". A number without a unit is read as ${unitSymbol(unit)}.`;
  return `What is the ${f.label.toLowerCase()}${f.suffix ? ` (${f.suffix})` : ''}?`;
};

const squash = (s) => s.toLowerCase().replace(/[\s_-]/g, '');

const parseTemp = (text, unit) => {
  const m = /^(-?\d+(?:\.\d+)?)\s*(°\s*c|c|celsius|k|kelvin)?$/i.exec(text.trim());
  if (!m) return { error: 'Please enter a number, optionally followed by C or K.' };
  const n = Number(m[1]);
  const u = m[2] ? (m[2].toLowerCase().startsWith('k') ? 'K' : 'C') : unit;
  if (u === 'K' && n < 0) return { error: 'A Kelvin temperature cannot be negative.' };
  const c = round(toCelsius(n, u), 2);
  return { value: c, display: u === 'K' ? `${n} K (${c} °C)` : `${n} °C` };
};

export const parseAnswer = (step, raw, unit) => {
  const text = raw.trim();
  if (step.key === 'machine_id') {
    if (/^skip$/i.test(text)) return { value: null, display: 'Unassigned' };
    if (!text) return { error: 'Please enter a machine ID or type "skip".' };
    return { value: text, display: text };
  }
  if (step.key === 'Machine_Type') {
    const match = MACHINE_TYPES.find((t) => squash(t) === squash(text));
    if (match) return { value: match, display: typeLabel(match) };
    return { error: `I don't recognise that type. Options include: ${MACHINE_TYPES.slice(0, 8).map(typeLabel).join(', ')} and ${MACHINE_TYPES.length - 8} more.` };
  }
  if (step.key === 'AI_Supervision') {
    if (/^(y|yes|true|1)$/i.test(text)) return { value: true, display: 'Yes' };
    if (/^(n|no|false|0)$/i.test(text)) return { value: false, display: 'No' };
    return { error: 'Please answer yes or no.' };
  }
  if (step.field.kind === 'temp') return parseTemp(text, unit);
  const err = validateNumber(step.field, text, unit);
  if (err) return { error: err };
  return { value: Number(text), display: `${Number(text)}${step.field.suffix ? ` ${step.field.suffix}` : ''}` };
};

export const buildGuidedPayload = (answers) => {
  const payload = { Machine_Type: answers.Machine_Type.value, AI_Supervision: answers.AI_Supervision.value };
  if (answers.machine_id?.value) payload.machine_id = answers.machine_id.value;
  REQUIRED_NUMERIC.forEach((f) => {
    payload[f.key] = answers[f.key].value;
  });
  OPTIONAL_FIELDS.forEach((f) => {
    payload[f.key] = null;
  });
  return payload;
};

const describePrediction = (p) =>
  `${p.machine_id} was screened ${relativeTime(p.created_at)}: ${p.status}, ${formatPct(p.failure_probability)} failure probability (${RISK_LABEL[p.maintenance_risk]} risk).`;

export const HELP =
  'I can run a guided analysis (16 short questions, then a real model prediction) or answer from your saved data: "latest prediction", "history for M-104", "machine overview" or "open alerts".';

const latest = async () => {
  const d = await listHistory({ limit: 1, sort_by: 'created_at', sort_order: 'desc' });
  if (!d.predictions?.length) return 'There are no saved predictions yet.';
  const p = d.predictions[0];
  const factors = (p.top_factors || []).map((f) => featureLabel(f.feature));
  return `${describePrediction(p)}${factors.length ? ` Inputs that raised the score: ${factors.join(', ')}.` : ''}`;
};

const machineHistory = async (id) => {
  const d = await listHistory({ machine_id: id, limit: 3, sort_by: 'created_at', sort_order: 'desc' });
  if (!d.total) return `No saved predictions match "${id}".`;
  return `Found ${d.total} prediction${d.total === 1 ? '' : 's'} matching "${id}". Most recent: ${d.predictions.map(describePrediction).join(' ')}`;
};

const overview = async () => {
  const d = await getDashboard();
  const h = d.health_counts;
  if (!d.monitored_machines) return `You have ${d.total_registered_machines} registered machine(s) and none have been screened yet.`;
  return `Of ${d.monitored_machines} screened machine(s): ${h.healthy} Healthy, ${h.at_risk} At Risk, ${h.critical} Critical (latest result per machine). ${d.total_predictions} predictions saved in total.`;
};

const openAlerts = async () => {
  const d = await listAlerts({ resolved: false, limit: 50 });
  if (!d.total) return 'There are no open alerts.';
  const unread = d.alerts.filter((a) => !a.acknowledged).length;
  return `${d.total} open alert(s), ${unread} not yet acknowledged. Newest: ${d.alerts[0].title}.`;
};

export const answerQuestion = async (text) => {
  const t = text.toLowerCase();
  const idMatch = /(?:history|machine|for)\s+(?:for\s+|of\s+)?([a-z0-9][a-z0-9_-]*\d[a-z0-9_-]*)/i.exec(text);
  if (idMatch) return { text: await machineHistory(idMatch[1]) };
  if (/(latest|last|recent)/.test(t)) return { text: await latest() };
  if (/(guided|analy|start|predict|screen|check a machine)/.test(t)) return { start: true };
  if (/(alert|warning|notification)/.test(t)) return { text: await openAlerts() };
  if (/(overview|how many|critical|at risk|healthy|status|dashboard|machines)/.test(t)) return { text: await overview() };
  return { text: `I can only answer a few fixed questions. ${HELP}` };
};
