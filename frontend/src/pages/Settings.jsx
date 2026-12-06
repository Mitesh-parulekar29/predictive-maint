import { PageShell } from '../components/common/PageShell';
import { ProfileForm } from '../components/settings/ProfileForm';
import { PreferenceToggles } from '../components/settings/PreferenceToggles';

export default function Settings() {
  return (
    <PageShell heading="Settings" subheading="Your profile and application preferences." testId="settings-page">
      <ProfileForm />
      <PreferenceToggles />
    </PageShell>
  );
}
