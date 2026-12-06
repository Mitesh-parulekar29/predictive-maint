import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, CheckCircle2, Cpu, OctagonAlert, Plus, RotateCw } from 'lucide-react';
import { PageShell } from '../components/common/PageShell';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Button } from '../components/common/Button';
import { StatCard } from '../components/dashboard/StatCard';
import { HealthChart } from '../components/dashboard/HealthChart';
import { RecentActivity } from '../components/dashboard/RecentActivity';
import { AddMachineDialog } from '../components/dashboard/AddMachineDialog';
import { useUnits } from '../context/UnitContext';
import useAutoRefresh from '../hooks/useAutoRefresh';
import { getDashboard, listMachines } from '../services/dashboardService';
import { getErrorMessage } from '../services/api';
import { relativeTime } from '../utils/format';

const Skeleton = () => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" data-testid="dashboard-loading">
    {[0, 1, 2, 3].map((i) => (
      <div key={i} className="card h-[118px] animate-pulse bg-white" />
    ))}
  </div>
);

const Stats = ({ data }) => (
  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
    <StatCard label="Total Machines" value={data.total_registered_machines} hint={`${data.monitored_machines} with screenings`} icon={Cpu} testId="stat-total-machines" />
    <StatCard label="Healthy" value={data.health_counts.healthy} icon={CheckCircle2} tone="healthy" testId="stat-healthy" />
    <StatCard label="At Risk" value={data.health_counts.at_risk} icon={AlertTriangle} tone="risk" testId="stat-at-risk" />
    <StatCard label="Predicted Failures" value={data.predicted_failures} hint="Critical" icon={OctagonAlert} tone="critical" testId="stat-predicted-failures" />
  </div>
);

export default function Dashboard() {
  const { refreshSeconds } = useUnits();
  const [data, setData] = useState(null);
  const [machines, setMachines] = useState([]);
  const [error, setError] = useState('');
  const [updatedAt, setUpdatedAt] = useState(null);
  const [refreshing, setRefreshing] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const load = useCallback(async () => {
    setRefreshing(true);
    try {
      const [d, m] = await Promise.all([getDashboard(), listMachines()]);
      setData(d);
      setMachines(m.machines || []);
      setUpdatedAt(new Date().toISOString());
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load the dashboard.'));
    } finally {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  useAutoRefresh(load, refreshSeconds);

  const machineNames = useMemo(() => Object.fromEntries(machines.map((m) => [m.machine_id, m.name])), [machines]);
  const isEmpty = data && data.total_registered_machines === 0 && data.monitored_machines === 0;

  const actions = (
    <div className="flex flex-wrap items-center gap-3">
      {updatedAt && (
        <span className="text-xs text-ink-faint" data-testid="dashboard-updated-at">
          Updated {relativeTime(updatedAt)}
          {refreshSeconds ? ` · auto-refresh every ${refreshSeconds >= 60 ? `${refreshSeconds / 60} min` : `${refreshSeconds} s`}` : ' · auto-refresh off'}
        </span>
      )}
      <Button variant="secondary" size="sm" icon={RotateCw} onClick={load} loading={refreshing} data-testid="dashboard-refresh-btn">Refresh</Button>
      <Button size="sm" icon={Plus} onClick={() => setDialogOpen(true)} data-testid="add-machine-btn">Add machine</Button>
    </div>
  );

  return (
    <PageShell heading="Overview" subheading="Machine health across your floor." actions={actions} testId="dashboard-page">
      {error && <ErrorBanner message={error} onRetry={load} testId="dashboard-error" />}
      {!data && !error && <Skeleton />}
      {isEmpty && (
        <div className="card">
          <EmptyState
            icon={Cpu}
            title="No machines yet"
            description="Add your first machine, then run a screening to see its health here."
            action={<Button icon={Plus} onClick={() => setDialogOpen(true)} data-testid="empty-add-machine-btn">Add machine</Button>}
            testId="dashboard-empty"
          />
        </div>
      )}
      {data && !isEmpty && (
        <>
          <Stats data={data} />
          <div className="grid items-start gap-6 lg:grid-cols-[1fr_2fr]">
            <HealthChart counts={data.health_counts} />
            <RecentActivity items={data.recent_activity || []} machineNames={machineNames} />
          </div>
          <Link to="/predict-failure" className="inline-flex text-sm font-semibold text-brand-600 hover:text-brand-700" data-testid="dashboard-predict-link">
            Predict Failure →
          </Link>
        </>
      )}
      <AddMachineDialog open={dialogOpen} onClose={() => setDialogOpen(false)} onCreated={load} />
    </PageShell>
  );
}
