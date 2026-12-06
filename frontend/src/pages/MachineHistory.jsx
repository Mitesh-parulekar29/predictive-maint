import { History } from 'lucide-react';
import { PageShell } from '../components/common/PageShell';
import { EmptyState } from '../components/common/EmptyState';

export default function MachineHistory() {
  return (
    <PageShell heading="Machine History" subheading="Every saved prediction, filterable and exportable." testId="history-page">
      <div className="card">
        <EmptyState
          icon={History}
          title="No predictions to list yet"
          description="Saved predictions will appear here with filters, sorting and CSV export once history is connected to the API."
          testId="history-empty"
        />
      </div>
    </PageShell>
  );
}
