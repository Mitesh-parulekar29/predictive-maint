import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertCircle, CheckCircle2 } from 'lucide-react';
import { AuthLayout } from '../components/layout/AuthLayout';
import { FormField } from '../components/common/FormField';
import { Button } from '../components/common/Button';
import { register } from '../services/authService';

const EMPTY = { full_name: '', username: '', email: '', password: '', confirm_password: '' };

const FIELDS = [
  { id: 'full_name', label: 'Full name', autoComplete: 'name' },
  { id: 'username', label: 'Username', autoComplete: 'username' },
  { id: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { id: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
  { id: 'confirm_password', label: 'Confirm password', type: 'password', autoComplete: 'new-password' },
];

const clientValidate = (f) => {
  const e = {};
  FIELDS.forEach(({ id, label }) => {
    if (!f[id].trim()) e[id] = `${label} is required.`;
  });
  if (!e.confirm_password && f.password !== f.confirm_password) e.confirm_password = 'Passwords do not match.';
  return e;
};

const Success = () => (
  <div className="space-y-6" data-testid="register-success">
    <div role="status" className="flex items-start gap-3 rounded-card border border-healthy/20 bg-healthy-soft p-4 text-sm font-medium text-healthy">
      <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0" aria-hidden="true" />
      Account created. An admin must approve it before you can sign in.
    </div>
    <Link to="/login" className="inline-flex text-sm font-semibold text-brand-600 hover:text-brand-700" data-testid="back-to-login-link">
      ← Back to Sign in
    </Link>
  </div>
);

export default function Register() {
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = clientValidate(form);
    setErrors(errs);
    setError('');
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await register({ ...form, full_name: form.full_name.trim(), username: form.username.trim(), email: form.email.trim() });
      setDone(true);
    } catch (err) {
      const data = err?.response?.data;
      if (data?.errors) setErrors(data.errors);
      if (!err?.response) setError('Cannot reach the server. Check that the API is running.');
      else if (err.response.status === 429) setError('Too many attempts. Try again later.');
      else if (!data?.errors) setError(data?.error || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Create an account" subtitle="An admin reviews every new account before first sign-in.">
      {done ? (
        <Success />
      ) : (
        <>
          <form onSubmit={onSubmit} noValidate className="space-y-4" data-testid="register-form">
            {error && (
              <div role="alert" data-testid="register-error" className="flex items-start gap-2.5 rounded-lg border border-critical/20 bg-critical-soft px-3.5 py-3 text-sm font-medium text-critical">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                {error}
              </div>
            )}
            {FIELDS.map((f) => (
              <FormField key={f.id} {...f} value={form[f.id]} onChange={onChange} error={errors[f.id]} />
            ))}
            <Button type="submit" size="lg" loading={loading} className="w-full" data-testid="register-submit-btn">
              Create account
            </Button>
          </form>
          <p className="mt-8 text-sm text-ink-soft">
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700" data-testid="sign-in-link">
              Sign in
            </Link>
          </p>
        </>
      )}
    </AuthLayout>
  );
}
