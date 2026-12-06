import { useEffect, useState } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { FormField } from '../common/FormField';
import { Button } from '../common/Button';
import { ErrorBanner } from '../common/ErrorBanner';
import { useAuth } from '../../context/AuthContext';
import { updateMe } from '../../services/userService';
import { getErrorMessage } from '../../services/api';

export const ProfileForm = () => {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({ full_name: '', email: '' });
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [saved, setSaved] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    setForm({ full_name: user?.full_name || '', email: user?.email || '' });
  }, [user?.full_name, user?.email]);

  const set = (k) => (e) => {
    setSaved(false);
    setForm((f) => ({ ...f, [k]: e.target.value }));
  };

  const submit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.full_name.trim()) errs.full_name = 'Full name is required.';
    if (!form.email.trim()) errs.email = 'Email is required.';
    setErrors(errs);
    setError('');
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      const updated = await updateMe({ full_name: form.full_name.trim(), email: form.email.trim() });
      setUser(updated);
      setSaved(true);
    } catch (err) {
      const data = err?.response?.data;
      if (data?.errors) setErrors(data.errors);
      else setError(getErrorMessage(err, 'Could not save your profile.'));
    } finally {
      setLoading(false);
    }
  };

  const unchanged = form.full_name === (user?.full_name || '') && form.email === (user?.email || '');

  return (
    <form onSubmit={submit} noValidate className="card space-y-5 p-6 sm:p-8" data-testid="profile-form">
      <div>
        <h3 className="text-base font-bold md:text-lg">User Profile</h3>
        <p className="text-xs text-ink-faint">Signed in as <span className="font-mono">{user?.username}</span></p>
      </div>
      {error && <ErrorBanner message={error} testId="profile-error" />}
      <div className="grid gap-5 sm:grid-cols-2">
        <FormField id="profile_full_name" label="Full name" autoComplete="name" value={form.full_name} onChange={set('full_name')} error={errors.full_name} />
        <FormField id="profile_email" label="Email" type="email" autoComplete="email" value={form.email} onChange={set('email')} error={errors.email} />
        <FormField id="profile_role" label="Role" value={user?.role || ''} readOnly disabled helper="Only an admin can change roles." className="[&_input]:capitalize [&_input]:bg-canvas" />
      </div>
      <div className="flex items-center justify-end gap-4">
        {saved && (
          <span role="status" className="flex items-center gap-1.5 text-sm font-medium text-healthy" data-testid="profile-saved">
            <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> Saved
          </span>
        )}
        <Button type="submit" loading={loading} disabled={unchanged} title={unchanged ? 'No changes to save' : undefined} data-testid="save-profile-btn">
          Save Profile
        </Button>
      </div>
    </form>
  );
};

export default ProfileForm;
