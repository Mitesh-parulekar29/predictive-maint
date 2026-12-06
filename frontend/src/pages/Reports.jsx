import { FileBarChart } from 'lucide-react';
import { PageShell } from '../components/common/PageShell';
import { EmptyState } from '../components/common/EmptyState';

export default function Reports() {
  return (
    <PageShell
      heading="Maintenance Summary Report"
      subheading="30-day overview of predictions and machine health statistics."
      testId="reports-page"
    >
      <div className="card">
        <EmptyState
          icon={FileBarChart}
          title="No report data yet"
          description="KPIs, weekly volume and health breakdowns will appear here once reports are connected to the API."
          testId="reports-empty"
        />
      </div>
    </PageShell>
  );
}
