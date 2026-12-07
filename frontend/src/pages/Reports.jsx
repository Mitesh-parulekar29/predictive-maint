import { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronDown, Download, FileBarChart, FileSpreadsheet, FileText } from 'lucide-react';
import { PageShell } from '../components/common/PageShell';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Button } from '../components/common/Button';
import { Disclaimer } from '../components/common/Disclaimer';
import { ReportKpis } from '../components/reports/ReportKpis';
import { WeeklyVolumeChart } from '../components/reports/WeeklyVolumeChart';
import { HealthCategoryBars, SensorAverages } from '../components/reports/HealthCategoryBars';
import { useUnits } from '../context/UnitContext';
import { exportReport, getSummary } from '../services/reportService';
import { getErrorMessage } from '../services/api';
import { downloadBlob, filenameFromHeaders } from '../utils/format';

const DownloadMenu = ({ onDownload, busy }) => {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    document.addEventListener('mousedown', close);
    return () => document.removeEventListener('mousedown', close);
  }, []);
  const pick = (f) => {
    setOpen(false);
    onDownload(f);
  };
  const item = 'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium hover:bg-brand-50';
  return (
    <div className="relative" ref={ref} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)}>
      <Button icon={Download} loading={busy} onClick={() => setOpen((o) => !o)} aria-haspopup="menu" aria-expanded={open} data-testid="download-report-btn">
        Download Report <ChevronDown className="h-4 w-4" aria-hidden="true" />
      </Button>
      {open && (
        <div role="menu" className="absolute right-0 top-12 z-30 w-44 animate-fade-up rounded-card border border-line bg-surface p-1.5 shadow-pop">
          <button role="menuitem" type="button" className={item} onClick={() => pick('csv')} data-testid="download-csv-btn"><FileSpreadsheet className="h-4 w-4 text-healthy" /> CSV</button>
          <button role="menuitem" type="button" className={item} onClick={() => pick('pdf')} data-testid="download-pdf-btn"><FileText className="h-4 w-4 text-critical" /> PDF</button>
        </div>
      )}
    </div>
  );
};

export default function Reports() {
  const { unit } = useUnits();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      setSummary(await getSummary());
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load the report.'));
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const onDownload = async (format) => {
    setBusy(true);
    try {
      const res = await exportReport(format);
      downloadBlob(res.data, filenameFromHeaders(res.headers, `maintenance_report.${format}`));
    } catch (err) {
      setError(getErrorMessage(err, 'Download failed.'));
    } finally {
      setBusy(false);
    }
  };

  const empty = summary && summary.total_predictions === 0;

  return (
    <PageShell
      heading="Maintenance Summary Report"
      subheading="30-day overview of predictions and machine health statistics."
      actions={summary && !empty && <DownloadMenu onDownload={onDownload} busy={busy} />}
      testId="reports-page"
    >
      {error && <ErrorBanner message={error} onRetry={load} testId="reports-error" />}
      {!summary && !error && <div className="card h-40 animate-pulse" data-testid="reports-loading" />}
      {empty && (
        <div className="card">
          <EmptyState icon={FileBarChart} title="No predictions in the last 30 days" description="Run a screening and this report will fill in." testId="reports-empty" />
        </div>
      )}
      {summary && !empty && (
        <>
          <ReportKpis summary={summary} />
          <div className="grid items-start gap-6 lg:grid-cols-[1.6fr_1fr]">
            <WeeklyVolumeChart weeks={summary.weekly_volume || []} />
            <HealthCategoryBars breakdown={summary.risk_breakdown} total={summary.total_predictions} />
          </div>
          <SensorAverages averages={summary.sensor_averages} unit={unit} />
          <Disclaimer testId="reports-disclaimer" />
        </>
      )}
    </PageShell>
  );
}
