import { Settings as SettingsIcon } from 'lucide-react';
import { PageShell } from '../components/common/PageShell';
import { EmptyState } from '../components/common/EmptyState';
import { useAuth } from '../context/AuthContext';

const ProfileSummary = () => {
  const { user } = useAuth();
  const rows = [
    ['Full name', user?.full_name],
    ['Username', user?.username],
    ['Email', user?.email],
    ['Role', user?.role],
  ];
  return (
    <div className="card p-6 sm:p-8" data-testid="profile-summary">
      <h3 className="text-base font-bold md:text-lg">User Profile</h3>
      <dl className="mt-5 grid gap-5 sm:grid-cols-2">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-xs font-semibold uppercase tracking-wider text-ink-faint">{k}</dt>
            <dd className={`mt-1 text-sm font-medium ${k === 'Role' ? 'capitalize' : ''} text-ink`} data-testid={`profile-${k.toLowerCase().replace(' ', '-')}`}>{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  );
};

export default function Settings() {
  return (
    <PageShell heading="Settings" subheading="Your profile and application preferences." testId="settings-page">
      <ProfileSummary />
      <div className="card">
        <EmptyState
          icon={SettingsIcon}
          title="Preferences coming next"
          description="Profile editing, notification preferences and auto-refresh will be added here. The temperature unit can already be switched from the header."
          testId="settings-empty"
        />
      </div>
    </PageShell>
  );
}
