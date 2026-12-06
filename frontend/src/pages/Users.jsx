import { PageShell } from '../components/common/PageShell';
import { UserApprovals } from '../components/settings/UserApprovals';

export default function Users() {
  return (
    <PageShell heading="User Access" subheading="Approve new accounts, disable access and manage roles." testId="users-page">
      <UserApprovals />
    </PageShell>
  );
}
