import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Activity, ArrowLeft, CalendarDays, Pencil, Trash2 } from 'lucide-react';
import { PageShell } from '../components/common/PageShell';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Button } from '../components/common/Button';
import { StatusBadge } from '../components/common/StatusBadge';
import { AddMachineDialog } from '../components/dashboard/AddMachineDialog';
import { PredictionDetails } from '../components/history/PredictionDetails';
import { WeekMatrix, dayKey, lastSevenDays, summarizeDays } from '../components/machines/WeekMatrix';
import { WeekTrendChart } from '../components/machines/WeekTrendChart';
import { useMachineDelete } from '../components/machines/useMachineDelete';
import { useUnits } from '../context/UnitContext';
import { getMachine } from '../services/dashboardService';
import { listHistory } from '../services/historyService';
import { getHealth } from '../services/predictionService';
import { getErrorMessage } from '../services/api';
import { formatDateTime, formatPct } from '../utils/format';
import { typeLabel } from '../utils/predictionFields';

const Readout = ({ label, value, tone = 'text-ink', testId }) => (
  <div className="px-5 py-4">
    <p className="text-xs text-ink-faint">{label}</p>
    <p className={`readout mt-1 text-2xl font-semibold ${tone}`} data-testid={testId}>{value}</p>
  </div>
);

const CheckList = ({ checks, onOpen, dayLabel }) => (
  <div className="card overflow-hidden" data-testid="week-checks">
    <div className="px-6 pb-3 pt-5">
      <h3 className="text-base font-bold md:text-lg">Checks {dayLabel ? `on ${dayLabel}` : 'this week'}</h3>
    </div>
    {checks.length === 0 ? (
      <p className="px-6 pb-6 text-sm text-ink-soft" data-testid="week-checks-empty">No checks for this period.</p>
    ) : (
      <ul className="divide-y divide-line border-t border-line">
        {[...checks].reverse().map((c) => (
          <li key={c.id}>
            <button type="button" onClick={() => onOpen(c.id)} data-testid={`week-check-${c.id}`} className="flex w-full items-center justify-between gap-3 px-6 py-3 text-left transition-colors duration-150 hover:bg-surface-2">
              <span className="text-sm text-ink-soft">{formatDateTime(c.created_at)}</span>
              <span className="flex items-center gap-4">
                <span className="readout text-sm font-semibold">{formatPct(c.failure_probability)}</span>
                <StatusBadge status={c.status} />
              </span>
            </button>
          </li>
        ))}
      </ul>
    )}
  </div>
);

export default function MachineWeek() {
  const { machineId } = useParams();
  const navigate = useNavigate();
  const { unit } = useUnits();
  const [machine, setMachine] = useState(undefined);
  const [checks, setChecks] = useState(null);
  const [thresholds, setThresholds] = useState(null);
  const [error, setError] = useState('');
  const [selected, setSelected] = useState(null);
  const [openId, setOpenId] = useState(null);
  const [editOpen, setEditOpen] = useState(false);
  const days = useMemo(lastSevenDays, []);

  const load = useCallback(async () => {
    setError('');
    getMachine(machineId).then(setMachine).catch(() => setMachine(null));
    getHealth().then((h) => setThresholds(h?.model?.thresholds || null)).catch(() => {});
    try {
      const d = await listHistory({ machine_id: machineId, start_date: dayKey(days[0]), limit: 100, sort_by: 'created_at', sort_order: 'asc' });
      setChecks(d.predictions || []);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load this machine\u2019s week.'));
    }
  }, [machineId, days]);

  useEffect(() => {
    load();
  }, [load]);

  const { askDelete, deleteError, deleteDialog } = useMachineDelete(() => navigate('/machines'));

  const summary = useMemo(() => summarizeDays(days, checks || []), [days, checks]);
  const visible = (checks || []).filter((c) => !selected || dayKey(c.created_at) === selected);
  const latest = checks?.length ? checks[checks.length - 1] : null;
  const peak = checks?.length ? Math.max(...checks.map((c) => c.failure_probability)) : null;
  const criticalCount = (checks || []).filter((c) => c.status === 'Critical').length;
  const dayLabel = selected ? summary.find((s) => s.key === selected)?.date.toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }) : null;

  const actions = (
    <div className="flex flex-wrap gap-2">
      <Link to={`/run-check?machine=${encodeURIComponent(machineId)}`} className="inline-flex h-10 items-center gap-2 rounded-lg bg-brand-500 px-4 text-sm font-semibold text-white transition-colors duration-150 hover:bg-brand-600" data-testid="week-run-check-link">
        <Activity className="h-4 w-4" aria-hidden="true" /> Run a check
      </Link>
      {machine && <Button variant="secondary" icon={Pencil} onClick={() => setEditOpen(true)} data-testid="week-edit-btn">Edit</Button>}
      {machine && <Button variant="secondary" icon={Trash2} onClick={() => askDelete(machine)} data-testid="week-delete-btn">Delete</Button>}
    </div>
  );

  return (
    <PageShell
      heading={machine?.name || machineId}
      subheading={machine ? `${machineId} · ${typeLabel(machine.machine_type)}` : machine === null ? `${machineId} · not in your machine list` : machineId}
      actions={actions}
      testId="machine-week-page"
    >
      <Link to="/machines" className="-mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-brand-600 hover:text-brand-700" data-testid="week-back-link">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> All machines
      </Link>
      {(error || deleteError) && <ErrorBanner message={error || deleteError} onRetry={load} testId="week-error" />}
      {checks && (
        <>
          <div className="card grid grid-cols-2 divide-line sm:grid-cols-4 sm:divide-x [&>*:nth-child(-n+2)]:border-b [&>*:nth-child(-n+2)]:border-line sm:[&>*:nth-child(-n+2)]:border-b-0">
            <Readout label="Checks this week" value={checks.length} testId="week-count" />
            <Readout label="Peak probability" value={peak === null ? '—' : formatPct(peak)} testId="week-peak" />
            <Readout label="Critical results" value={criticalCount} tone={criticalCount ? 'text-critical' : 'text-ink'} testId="week-critical" />
            <div className="px-5 py-4">
              <p className="text-xs text-ink-faint">Latest status</p>
              <div className="mt-2">{latest ? <StatusBadge status={latest.status} testId="week-latest-status" /> : <span className="text-sm text-ink-soft">—</span>}</div>
            </div>
          </div>
          <section className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-base font-bold md:text-lg"><CalendarDays className="h-4 w-4 text-brand-500" aria-hidden="true" /> Last 7 days</h3>
              {selected && <button type="button" onClick={() => setSelected(null)} className="text-sm font-semibold text-brand-600" data-testid="week-clear-day-btn">Show whole week</button>}
            </div>
            <WeekMatrix summary={summary} selected={selected} onSelect={setSelected} />
          </section>
          <div className="grid items-start gap-6 lg:grid-cols-[1.4fr_1fr]">
            <WeekTrendChart checks={checks} thresholds={thresholds} />
            <CheckList checks={visible} onOpen={setOpenId} dayLabel={dayLabel} />
          </div>
        </>
      )}
      {!checks && !error && <div className="card h-48 animate-pulse" data-testid="week-loading" />}
      <PredictionDetails id={openId} unit={unit} onClose={() => setOpenId(null)} />
      <AddMachineDialog open={editOpen} machine={machine} onClose={() => setEditOpen(false)} onCreated={(m) => setMachine(m)} />
      {deleteDialog}
    </PageShell>
  );
}
