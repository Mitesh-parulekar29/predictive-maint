import { LayoutDashboard } from 'lucide-react';
import { PageShell } from '../components/common/PageShell';
import { EmptyState } from '../components/common/EmptyState';

export default function Dashboard() {
  return (
    <PageShell heading="Overview" subheading="Machine health across your floor." testId="dashboard-page">
      <div className="card">
        <EmptyState
          icon={LayoutDashboard}
          title="No machine data to show yet"
          description="Machine counts, the health overview and recent activity will appear here once the dashboard is connected to the API."
          testId="dashboard-empty"
        />
      </div>
    </PageShell>
  );
}
