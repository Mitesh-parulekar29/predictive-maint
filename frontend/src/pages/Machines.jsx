import { useCallback, useEffect, useMemo, useState } from 'react';
import { Cpu, Plus, Search } from 'lucide-react';
import { PageShell } from '../components/common/PageShell';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Button } from '../components/common/Button';
import { AddMachineDialog } from '../components/dashboard/AddMachineDialog';
import { MachineCard } from '../components/machines/MachineCard';
import { useMachineDelete } from '../components/machines/useMachineDelete';
import { listMachines } from '../services/dashboardService';
import { listHistory } from '../services/historyService';
import { getErrorMessage } from '../services/api';
import { typeLabel } from '../utils/predictionFields';

const FILTERS = ['All', 'Critical', 'At Risk', 'Healthy', 'No checks'];
const RANK = { Critical: 0, 'At Risk': 1, Healthy: 2 };

const latestFor = (id) =>
  listHistory({ machine_id: id, limit: 1, sort_by: 'created_at', sort_order: 'desc' })
    .then((d) => d.predictions?.[0] || null)
    .catch(() => null);

export default function Machines() {
  const [machines, setMachines] = useState(null);
  const [latest, setLatest] = useState({});
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('All');
  const [dialog, setDialog] = useState({ open: false, machine: null });

  const load = useCallback(async () => {
    try {
      const d = await listMachines();
      const list = d.machines || [];
      setMachines(list);
      setError('');
      const entries = await Promise.all(list.map(async (m) => [m.machine_id, await latestFor(m.machine_id)]));
      setLatest(Object.fromEntries(entries));
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load machines.'));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const { askDelete, deleteError, deleteDialog } = useMachineDelete(load);

  const shown = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (machines || [])
      .filter((m) => !q || m.machine_id.toLowerCase().includes(q) || m.name?.toLowerCase().includes(q) || typeLabel(m.machine_type).toLowerCase().includes(q))
      .filter((m) => {
        const s = latest[m.machine_id]?.status;
        if (filter === 'All') return true;
        if (filter === 'No checks') return !s;
        return s === filter;
      })
      .sort((a, b) => (RANK[latest[a.machine_id]?.status] ?? 3) - (RANK[latest[b.machine_id]?.status] ?? 3));
  }, [machines, latest, query, filter]);

  const actions = <Button icon={Plus} onClick={() => setDialog({ open: true, machine: null })} data-testid="machines-add-btn">Add machine</Button>;

  return (
    <PageShell heading="Machines" subheading="Every registered machine, most urgent first. Open a week view for its last 7 days." actions={actions} testId="machines-page">
      {(error || deleteError) && <ErrorBanner message={error || deleteError} onRetry={load} testId="machines-error" />}
      {!machines && !error && <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">{[0, 1, 2].map((i) => <div key={i} className="card h-52 animate-pulse" />)}</div>}
      {machines && machines.length === 0 && (
        <div className="card">
          <EmptyState icon={Cpu} title="No machines registered" description="Add a machine to follow its checks and its week at a glance." action={<Button icon={Plus} onClick={() => setDialog({ open: true, machine: null })} data-testid="machines-empty-add-btn">Add machine</Button>} testId="machines-empty" />
        </div>
      )}
      {machines && machines.length > 0 && (
        <>
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div className="relative sm:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
              <label htmlFor="machine-search" className="sr-only">Search machines</label>
              <input id="machine-search" type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search by ID, name or type" className="field-input pl-9" data-testid="machines-search-input" />
            </div>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by latest status">
              {FILTERS.map((f) => (
                <button key={f} type="button" aria-pressed={filter === f} onClick={() => setFilter(f)} data-testid={`machines-filter-${f.toLowerCase().replace(' ', '-')}`}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors duration-150 ${filter === f ? 'bg-brand-500 text-white' : 'border border-line bg-surface text-ink-soft hover:border-brand-200'}`}>
                  {f}
                </button>
              ))}
            </div>
          </div>
          {shown.length === 0 ? (
            <div className="card">
              <EmptyState icon={Search} title="No machines match" description="Try another search or status filter." action={<Button variant="secondary" onClick={() => { setQuery(''); setFilter('All'); }} data-testid="machines-reset-btn">Reset filters</Button>} testId="machines-no-match" />
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
              {shown.map((m) => <MachineCard key={m.id || m.machine_id} machine={m} latest={latest[m.machine_id]} onEdit={(mm) => setDialog({ open: true, machine: mm })} onDelete={askDelete} />)}
            </div>
          )}
        </>
      )}
      <AddMachineDialog open={dialog.open} machine={dialog.machine} onClose={() => setDialog({ open: false, machine: null })} onCreated={load} />
      {deleteDialog}
    </PageShell>
  );
}
