import { useCallback, useEffect, useState } from 'react';
import { Download, History } from 'lucide-react';
import { PageShell } from '../components/common/PageShell';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Button } from '../components/common/Button';
import { HistoryFilters } from '../components/history/HistoryFilters';
import { HistoryTable } from '../components/history/HistoryTable';
import { PredictionDetails } from '../components/history/PredictionDetails';
import { useUnits } from '../context/UnitContext';
import { exportHistoryCsv, listHistory } from '../services/historyService';
import { getErrorMessage } from '../services/api';
import { downloadBlob, filenameFromHeaders } from '../utils/format';

const LIMIT = 20;
const EMPTY_FILTERS = { machine_id: '', risk: '', result: '', start_date: '', end_date: '' };

const useDebounced = (value, ms) => {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
};

export default function MachineHistory() {
  const { unit } = useUnits();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [sort, setSort] = useState({ by: 'created_at', order: 'desc' });
  const [page, setPage] = useState(1);
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [openId, setOpenId] = useState(null);
  const search = useDebounced(filters.machine_id, 300);

  const query = { ...filters, machine_id: search.trim(), sort_by: sort.by, sort_order: sort.order };

  const load = useCallback(async () => {
    try {
      setData(await listHistory({ ...query, page, limit: LIMIT }));
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load history.'));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [search, filters.risk, filters.result, filters.start_date, filters.end_date, sort.by, sort.order, page]);

  useEffect(() => {
    load();
  }, [load]);

  const onFilters = (f) => {
    setFilters(f);
    setPage(1);
  };

  const onSort = (key) => {
    setSort((s) => ({ by: key, order: s.by === key && s.order === 'desc' ? 'asc' : 'desc' }));
    setPage(1);
  };

  const onExport = async () => {
    setExporting(true);
    try {
      const res = await exportHistoryCsv(query);
      downloadBlob(res.data, filenameFromHeaders(res.headers, 'prediction_history.csv'));
    } catch (err) {
      setError(getErrorMessage(err, 'Export failed.'));
    } finally {
      setExporting(false);
    }
  };

  const hasFilters = Object.values(filters).some(Boolean);
  const rows = data?.predictions || [];

  const actions = (
    <Button variant="secondary" icon={Download} onClick={onExport} loading={exporting} disabled={!rows.length} title={!rows.length ? 'Nothing to export for these filters' : undefined} data-testid="history-export-btn">
      Export CSV
    </Button>
  );

  return (
    <PageShell heading="Machine History" subheading="Every saved prediction. Select a row for the full details." actions={actions} testId="history-page">
      <HistoryFilters filters={filters} onChange={onFilters} />
      {error && <ErrorBanner message={error} onRetry={load} testId="history-error" />}
      {data && rows.length === 0 && (
        <div className="card">
          <EmptyState
            icon={History}
            title={hasFilters ? 'No predictions match these filters' : 'No predictions yet'}
            description={hasFilters ? 'Try widening the date range or clearing a filter.' : 'Run a screening on the Predict Failure page and it will be listed here.'}
            action={hasFilters && <Button variant="secondary" onClick={() => onFilters(EMPTY_FILTERS)} data-testid="clear-filters-btn">Clear filters</Button>}
            testId="history-empty"
          />
        </div>
      )}
      {rows.length > 0 && (
        <HistoryTable rows={rows} sort={sort} onSort={onSort} page={page} limit={LIMIT} total={data.total} onPage={setPage} onOpen={setOpenId} />
      )}
      <PredictionDetails id={openId} unit={unit} onClose={() => setOpenId(null)} />
    </PageShell>
  );
}
