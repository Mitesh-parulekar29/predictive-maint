import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { StatusBadge, RISK_LABEL } from '../common/StatusBadge';
import { formatDateTime, formatPct } from '../../utils/format';

const COLUMNS = [
  { key: 'machine_id', label: 'Machine ID', sortable: true },
  { key: 'created_at', label: 'Prediction Date', sortable: true },
  { key: 'failure_probability', label: 'Failure Probability', sortable: true },
  { key: 'maintenance_risk', label: 'Risk Level', sortable: true },
  { key: 'status', label: 'Result', sortable: false },
];

const SortIcon = ({ active, order }) => {
  if (!active) return <ArrowUpDown className="h-3.5 w-3.5 opacity-50" aria-hidden="true" />;
  return order === 'asc' ? <ArrowUp className="h-3.5 w-3.5" aria-hidden="true" /> : <ArrowDown className="h-3.5 w-3.5" aria-hidden="true" />;
};

const HeaderCell = ({ col, sort, onSort }) => {
  const active = sort.by === col.key;
  if (!col.sortable) return <th scope="col" className="px-6 py-3">{col.label}</th>;
  return (
    <th scope="col" className="px-6 py-3" aria-sort={active ? (sort.order === 'asc' ? 'ascending' : 'descending') : 'none'}>
      <button type="button" onClick={() => onSort(col.key)} data-testid={`sort-${col.key}-btn`} className="inline-flex items-center gap-1.5 uppercase tracking-wider hover:text-ink">
        {col.label} <SortIcon active={active} order={sort.order} />
      </button>
    </th>
  );
};

const Pagination = ({ page, limit, total, onPage }) => {
  const pages = Math.max(1, Math.ceil(total / limit));
  const from = total ? (page - 1) * limit + 1 : 0;
  const to = Math.min(page * limit, total);
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line px-6 py-4 text-sm text-ink-soft">
      <span data-testid="history-range">{from}–{to} of {total}</span>
      <div className="flex items-center gap-2">
        <button type="button" disabled={page <= 1} onClick={() => onPage(page - 1)} aria-label="Previous page" data-testid="history-prev-btn" className="rounded-lg border border-line p-1.5 hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40">
          <ChevronLeft className="h-4 w-4" />
        </button>
        <span className="min-w-[72px] text-center font-medium text-ink" data-testid="history-page">Page {page} / {pages}</span>
        <button type="button" disabled={page >= pages} onClick={() => onPage(page + 1)} aria-label="Next page" data-testid="history-next-btn" className="rounded-lg border border-line p-1.5 hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-40">
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
};

export const HistoryTable = ({ rows, sort, onSort, page, limit, total, onPage, onOpen }) => (
  <div className="card overflow-hidden" data-testid="history-table">
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <thead className="border-b border-line bg-canvas/60 text-xs font-semibold uppercase tracking-wider text-ink-faint">
          <tr>
            {COLUMNS.map((c) => (
              <HeaderCell key={c.key} col={c} sort={sort} onSort={onSort} />
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {rows.map((p) => (
            <tr
              key={p.id}
              tabIndex={0}
              onClick={() => onOpen(p.id)}
              onKeyDown={(e) => (e.key === 'Enter' || e.key === ' ') && (e.preventDefault(), onOpen(p.id))}
              aria-label={`Open prediction for ${p.machine_id}`}
              data-testid={`history-row-${p.id}`}
              className="cursor-pointer transition-colors duration-150 hover:bg-brand-50/50 focus-visible:bg-brand-50/50"
            >
              <td className="px-6 py-3.5 font-mono text-[13px] font-medium">{p.machine_id}</td>
              <td className="px-6 py-3.5 text-ink-soft">{formatDateTime(p.created_at)}</td>
              <td className="px-6 py-3.5 font-semibold">{formatPct(p.failure_probability)}</td>
              <td className="px-6 py-3.5 text-ink-soft">{RISK_LABEL[p.maintenance_risk]}</td>
              <td className="px-6 py-3.5"><StatusBadge status={p.status} /></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
    <Pagination page={page} limit={limit} total={total} onPage={onPage} />
  </div>
);

export default HistoryTable;
