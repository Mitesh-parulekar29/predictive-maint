import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BellRing, Check, CheckCheck, ChevronLeft, ChevronRight, FileSearch } from 'lucide-react';
import { PageShell } from '../components/common/PageShell';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Button } from '../components/common/Button';
import { PredictionDetails } from '../components/history/PredictionDetails';
import { useUnits } from '../context/UnitContext';
import { useAlerts } from '../context/AlertContext';
import { listAlerts, updateAlert } from '../services/alertService';
import { getErrorMessage } from '../services/api';
import { formatDateTime, relativeTime } from '../utils/format';

const TABS = [
  { key: 'open', label: 'Open', params: { acknowledged: false, resolved: false } },
  { key: 'acknowledged', label: 'Acknowledged', params: { acknowledged: true, resolved: false } },
  { key: 'resolved', label: 'Resolved', params: { resolved: true } },
];
const LIMIT = 25;

const AlertCard = ({ a, busy, onAct, onOpen }) => {
  const critical = a.severity === 'critical';
  return (
    <li className="card flex flex-col gap-3 p-4 sm:flex-row sm:items-center sm:justify-between sm:p-5" data-testid={`alerts-row-${a.id}`}>
      <div className="flex min-w-0 gap-3">
        <span className={`led mt-1.5 ${critical ? 'bg-critical text-critical' : 'bg-risk text-risk'}`} aria-hidden="true" />
        <div className="min-w-0">
          <p className="text-sm font-bold text-ink">{a.title}</p>
          <p className="mt-0.5 text-sm text-ink-soft">{a.description}</p>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-ink-faint">
            <span className={`font-semibold ${critical ? 'text-critical' : 'text-risk'}`}>{critical ? 'Critical' : 'At Risk'}</span>
            <Link to={`/machines/${encodeURIComponent(a.machine_id)}`} className="readout font-semibold text-brand-600 hover:underline" data-testid={`alerts-machine-link-${a.id}`}>{a.machine_id}</Link>
            <span title={formatDateTime(a.created_at)}>{relativeTime(a.created_at)}</span>
            {a.resolved && a.resolved_at && <span>Resolved {relativeTime(a.resolved_at)}</span>}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2">
        {a.prediction_id && <Button size="sm" variant="ghost" icon={FileSearch} onClick={() => onOpen(a.prediction_id)} data-testid={`alerts-view-check-${a.id}`}>View check</Button>}
        {!a.acknowledged && !a.resolved && <Button size="sm" variant="secondary" icon={Check} disabled={busy} onClick={() => onAct(a, { acknowledged: true })} data-testid={`alerts-ack-btn-${a.id}`}>Acknowledge</Button>}
        {!a.resolved && <Button size="sm" icon={CheckCheck} disabled={busy} onClick={() => onAct(a, { acknowledged: true, resolved: true })} data-testid={`alerts-resolve-btn-${a.id}`}>Resolve</Button>}
      </div>
    </li>
  );
};

export default function Alerts() {
  const { unit } = useUnits();
  const { refreshAlerts } = useAlerts();
  const [tab, setTab] = useState('open');
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [openId, setOpenId] = useState(null);

  const load = useCallback(async () => {
    try {
      const params = TABS.find((t) => t.key === tab).params;
      setData(await listAlerts({ ...params, page, limit: LIMIT }));
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load alerts.'));
    }
  }, [tab, page]);

  useEffect(() => {
    load();
  }, [load]);

  const onAct = async (a, payload) => {
    setBusy(true);
    try {
      await updateAlert(a.id, payload);
      await Promise.all([load(), refreshAlerts()]);
    } catch (err) {
      setError(getErrorMessage(err, 'Could not update the alert.'));
    } finally {
      setBusy(false);
    }
  };

  const alerts = [...(data?.alerts || [])].sort((x, y) => (x.severity === 'critical' ? 0 : 1) - (y.severity === 'critical' ? 0 : 1));
  const pages = Math.max(1, Math.ceil((data?.total || 0) / LIMIT));

  return (
    <PageShell heading="Alerts" subheading="Triage machine alarms raised by At Risk and Critical checks. Critical first." testId="alerts-page">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Alert state">
        {TABS.map((t) => (
          <button key={t.key} type="button" role="tab" aria-selected={tab === t.key} onClick={() => { setTab(t.key); setPage(1); }} data-testid={`alerts-tab-${t.key}`}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors duration-150 ${tab === t.key ? 'bg-brand-500 text-white' : 'border border-line bg-surface text-ink-soft hover:border-brand-200'}`}>
            {t.label}{tab === t.key && data ? ` · ${data.total}` : ''}
          </button>
        ))}
      </div>
      {error && <ErrorBanner message={error} onRetry={load} testId="alerts-error" />}
      {!data && !error && <div className="card h-32 animate-pulse" />}
      {data && alerts.length === 0 && (
        <div className="card"><EmptyState icon={BellRing} title={`No ${TABS.find((t) => t.key === tab).label.toLowerCase()} alerts`} description="Alerts appear here when a check comes back At Risk or Critical." testId="alerts-empty" /></div>
      )}
      {alerts.length > 0 && <ul className="space-y-3">{alerts.map((a) => <AlertCard key={a.id} a={a} busy={busy} onAct={onAct} onOpen={setOpenId} />)}</ul>}
      {data && data.total > LIMIT && (
        <div className="flex items-center justify-end gap-2 text-sm">
          <button type="button" disabled={page <= 1} onClick={() => setPage(page - 1)} aria-label="Previous page" data-testid="alerts-prev-btn" className="rounded-lg border border-line p-1.5 hover:bg-surface-2 disabled:opacity-40"><ChevronLeft className="h-4 w-4" /></button>
          <span className="readout" data-testid="alerts-page">{page} / {pages}</span>
          <button type="button" disabled={page >= pages} onClick={() => setPage(page + 1)} aria-label="Next page" data-testid="alerts-next-btn" className="rounded-lg border border-line p-1.5 hover:bg-surface-2 disabled:opacity-40"><ChevronRight className="h-4 w-4" /></button>
        </div>
      )}
      <PredictionDetails id={openId} unit={unit} onClose={() => setOpenId(null)} />
    </PageShell>
  );
}
