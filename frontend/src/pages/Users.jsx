import { Users as UsersIcon } from 'lucide-react';
import { PageShell } from '../components/common/PageShell';
import { EmptyState } from '../components/common/EmptyState';

export default function Users() {
  return (
    <PageShell heading="User Access" subheading="Approve new accounts and manage roles." testId="users-page">
      <div className="card">
        <EmptyState
          icon={UsersIcon}
          title="User list not connected yet"
          description="Pending approvals, roles and enable/disable actions will appear here once user management is connected to the API."
          testId="users-empty"
        />
      </div>
    </PageShell>
  );
}
