import { Link } from 'react-router-dom';
import { Activity, CalendarDays, Pencil, Trash2 } from 'lucide-react';
import { StatusBadge } from '../common/StatusBadge';
import { formatPct, relativeTime } from '../../utils/format';
import { typeLabel } from '../../utils/predictionFields';

const LED = { Critical: 'bg-critical text-critical', 'At Risk': 'bg-risk text-risk', Healthy: 'bg-healthy text-healthy' };

const iconBtn = 'flex h-9 w-9 items-center justify-center rounded-lg border border-line text-ink-soft transition-colors duration-150 hover:border-brand-200 hover:text-brand-600';

export const MachineCard = ({ machine, latest, onEdit, onDelete }) => {
  const id = machine.machine_id;
  return (
    <article className="card flex flex-col gap-4 p-5 transition-colors duration-150 hover:border-brand-200" data-testid={`machine-card-${id}`}>
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-2">
            <span className={`led ${latest ? LED[latest.status] : 'bg-ink-faint text-ink-faint'}`} aria-hidden="true" />
            <span className="readout text-xs font-semibold text-ink-soft">{id}</span>
          </p>
          <h3 className="mt-1 text-base font-bold leading-snug text-ink">{machine.name}</h3>
          <p className="text-xs text-ink-faint">{typeLabel(machine.machine_type)}</p>
        </div>
        {latest ? <StatusBadge status={latest.status} /> : <span className="rounded-full bg-surface-2 px-2.5 py-1 text-xs font-semibold text-ink-soft">No checks</span>}
      </div>
      <dl className="grid grid-cols-2 gap-3 rounded-lg border border-line bg-surface-2/60 px-3.5 py-3">
        <div>
          <dt className="text-xs text-ink-faint">Last check</dt>
          <dd className="text-sm font-semibold text-ink" data-testid={`machine-last-check-${id}`}>{latest ? relativeTime(latest.created_at) : '—'}</dd>
        </div>
        <div>
          <dt className="text-xs text-ink-faint">Failure probability</dt>
          <dd className="readout text-sm font-semibold text-ink">{latest ? formatPct(latest.failure_probability) : '—'}</dd>
        </div>
      </dl>
      <div className="mt-auto flex items-center gap-2">
        <Link to={`/machines/${encodeURIComponent(id)}`} data-testid={`machine-week-link-${id}`} className="inline-flex h-9 flex-1 items-center justify-center gap-2 rounded-lg bg-brand-50 text-sm font-semibold text-brand-600 transition-colors duration-150 hover:bg-brand-100">
          <CalendarDays className="h-4 w-4" aria-hidden="true" /> Week view
        </Link>
        <Link to={`/run-check?machine=${encodeURIComponent(id)}`} aria-label={`Run a check on ${machine.name}`} title="Run a check" data-testid={`machine-run-check-${id}`} className={iconBtn}>
          <Activity className="h-4 w-4" />
        </Link>
        <button type="button" onClick={() => onEdit(machine)} aria-label={`Edit ${machine.name}`} title="Edit" data-testid={`machine-edit-btn-${id}`} className={iconBtn}>
          <Pencil className="h-4 w-4" />
        </button>
        <button type="button" onClick={() => onDelete(machine)} aria-label={`Delete ${machine.name}`} title="Delete" data-testid={`machine-delete-btn-${id}`} className={`${iconBtn} hover:!border-critical/40 hover:!text-critical`}>
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </article>
  );
};

export default MachineCard;
