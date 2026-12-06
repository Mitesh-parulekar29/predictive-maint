import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { AuthLayout } from '../components/layout/AuthLayout';
import { FormField } from '../components/common/FormField';
import { Button } from '../components/common/Button';
import { useAuth } from '../context/AuthContext';

const loginError = (err) => {
  const status = err?.response?.status;
  const msg = (err?.response?.data?.error || '').toLowerCase();
  if (!err?.response) return 'Cannot reach the server. Check that the API is running.';
  if (status === 429) return 'Too many attempts. Try again later.';
  if (status === 403 && msg.includes('pending')) return 'Your account is waiting for admin approval.';
  if (status === 403 && msg.includes('disabled')) return 'This account is disabled.';
  if (status === 401) return 'Invalid username or password.';
  return err.response.data?.error || 'Sign in failed. Please try again.';
};

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [form, setForm] = useState({ username: '', password: '' });
  const [fieldErrors, setFieldErrors] = useState({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    const errs = {};
    if (!form.username.trim()) errs.username = 'Enter your username.';
    if (!form.password) errs.password = 'Enter your password.';
    setFieldErrors(errs);
    setError('');
    if (Object.keys(errs).length) return;
    setLoading(true);
    try {
      await login(form.username.trim(), form.password);
      navigate(location.state?.from || '/dashboard', { replace: true });
    } catch (err) {
      setError(loginError(err));
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout title="Sign in" subtitle="Use the account your admin approved.">
      <form onSubmit={onSubmit} noValidate className="space-y-5" data-testid="login-form">
        {error && (
          <div role="alert" data-testid="login-error" className="flex items-start gap-2.5 rounded-lg border border-critical/20 bg-critical-soft px-3.5 py-3 text-sm font-medium text-critical">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            {error}
          </div>
        )}
        <FormField id="username" label="Username" autoComplete="username" value={form.username} onChange={onChange} error={fieldErrors.username} />
        <FormField id="password" label="Password" type="password" autoComplete="current-password" value={form.password} onChange={onChange} error={fieldErrors.password} />
        <Button type="submit" size="lg" loading={loading} className="w-full" data-testid="login-submit-btn">
          Sign in
        </Button>
      </form>
      <p className="mt-8 text-sm text-ink-soft">
        New here?{' '}
        <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700" data-testid="create-account-link">
          Create an account
        </Link>
      </p>
    </AuthLayout>
  );
}
