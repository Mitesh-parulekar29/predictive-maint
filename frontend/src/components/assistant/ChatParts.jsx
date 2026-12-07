import { Pencil } from 'lucide-react';
import { Button } from '../common/Button';
import { StatusBadge, RISK_LABEL } from '../common/StatusBadge';
import { SCREENING_NOTE } from '../common/Disclaimer';
import { formatPct } from '../../utils/format';
import { STEPS } from './assistantEngine';

export const Bubble = ({ m }) => (
  <div className={`flex ${m.from === 'user' ? 'justify-end' : 'justify-start'}`}>
    <div
      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed ${
        m.from === 'user' ? 'rounded-br-md bg-brand-500 text-white' : m.error ? 'rounded-bl-md bg-critical-soft text-critical' : 'rounded-bl-md bg-surface-2 text-ink'
      }`}
    >
      {m.meta && <p className="mb-1 text-[11px] font-bold uppercase tracking-wider text-brand-600" data-testid="assistant-question-progress">{m.meta}</p>}
      {m.text}
    </div>
  </div>
);

export const ResultBubble = ({ r }) => (
  <div className="rounded-2xl rounded-bl-md border border-brand-100 bg-surface p-3.5 text-sm" data-testid="assistant-result">
    <p className="text-[11px] font-bold uppercase tracking-wider text-brand-600">Model prediction · from the API</p>
    <div className="mt-2 flex items-center justify-between gap-2">
      <span className="font-mono text-xs">{r.machine_id}</span>
      <StatusBadge status={r.status} />
    </div>
    <p className="mt-2">
      <b>{formatPct(r.failure_probability)}</b> failure probability · {RISK_LABEL[r.maintenance_risk]} risk
    </p>
    <p className="mt-1 text-ink-soft">{r.recommendation}</p>
    <p className="mt-2 text-xs text-ink-faint">{SCREENING_NOTE}</p>
  </div>
);

export const SummaryCard = ({ answers, onEdit, onConfirm, onCancel, running }) => (
  <div className="rounded-2xl border border-line bg-surface p-3.5" data-testid="assistant-summary">
    <p className="text-sm font-bold">Check your answers</p>
    <ul className="mt-2 divide-y divide-line text-sm">
      {STEPS.map((s) => (
        <li key={s.key} className="flex items-center justify-between gap-2 py-1.5">
          <span className="text-ink-soft">{s.label}</span>
          <span className="flex items-center gap-1.5 text-right font-semibold">
            {answers[s.key]?.display}
            <button type="button" onClick={() => onEdit(s.key)} disabled={running} aria-label={`Edit ${s.label}`} data-testid={`assistant-edit-${s.key}`} className="rounded p-1 text-ink-faint hover:bg-canvas hover:text-brand-600">
              <Pencil className="h-3.5 w-3.5" />
            </button>
          </span>
        </li>
      ))}
    </ul>
    <div className="mt-3 flex gap-2">
      <Button size="sm" onClick={onConfirm} loading={running} className="flex-1" data-testid="assistant-confirm-btn">Run prediction</Button>
      <Button size="sm" variant="secondary" onClick={onCancel} disabled={running} data-testid="assistant-cancel-btn">Cancel</Button>
    </div>
  </div>
);
