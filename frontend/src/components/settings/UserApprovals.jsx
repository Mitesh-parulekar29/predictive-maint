import { useCallback, useEffect, useState } from 'react';
import { Users as UsersIcon } from 'lucide-react';
import { Button } from '../common/Button';
import { ConfirmDialog } from '../common/ConfirmDialog';
import { ErrorBanner } from '../common/ErrorBanner';
import { EmptyState } from '../common/EmptyState';
import { useAuth } from '../../context/AuthContext';
import * as userService from '../../services/userService';
import { getErrorMessage } from '../../services/api';
import { formatDateTime } from '../../utils/format';

const TABS = [
  { value: '', label: 'All' },
  { value: 'pending', label: 'Pending' },
  { value: 'active', label: 'Active' },
  { value: 'disabled', label: 'Disabled' },
];

const STATUS_STYLE = {
  active: 'bg-healthy-soft text-healthy',
  pending: 'bg-risk-soft text-risk',
  disabled: 'bg-surface-2 text-ink-soft',
};

const UserStatus = ({ status }) => (
  <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${STATUS_STYLE[status]}`}>
    <span className="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true" /> {status}
  </span>
);

const Row = ({ u, isSelf, busy, onAction }) => (
  <tr data-testid={`user-row-${u.username}`}>
    <td className="px-6 py-3.5">
      <p className="font-semibold text-ink">{u.full_name}{isSelf && <span className="ml-2 text-xs font-medium text-ink-faint">(you)</span>}</p>
      <p className="font-mono text-xs text-ink-faint">{u.username}</p>
    </td>
    <td className="px-6 py-3.5 text-ink-soft">{u.email}</td>
    <td className="px-6 py-3.5"><UserStatus status={u.status} /></td>
    <td className="px-6 py-3.5">
      <select
        aria-label={`Role for ${u.username}`}
        value={u.role}
        disabled={busy || u.status === 'pending'}
        title={u.status === 'pending' ? 'Approve the account before changing its role' : undefined}
        onChange={(e) => onAction('role', u, e.target.value)}
        data-testid={`role-select-${u.username}`}
        className="rounded-lg border border-line bg-surface px-2.5 py-1.5 text-sm capitalize disabled:cursor-not-allowed disabled:opacity-60"
      >
        <option value="operator">Operator</option>
        <option value="admin">Admin</option>
      </select>
    </td>
    <td className="px-6 py-3.5 text-xs text-ink-faint">{formatDateTime(u.created_at)}</td>
    <td className="px-6 py-3.5 text-right">
      {u.status === 'pending' && <Button size="sm" disabled={busy} onClick={() => onAction('approve', u)} data-testid={`approve-btn-${u.username}`}>Approve</Button>}
      {u.status === 'active' && <Button size="sm" variant="secondary" disabled={busy} onClick={() => onAction('disable', u)} data-testid={`disable-btn-${u.username}`}>Disable</Button>}
      {u.status === 'disabled' && <Button size="sm" variant="secondary" disabled={busy} onClick={() => onAction('enable', u)} data-testid={`enable-btn-${u.username}`}>Enable</Button>}
    </td>
  </tr>
);

const confirmCopy = (c) =>
  c.type === 'disable'
    ? { title: `Disable ${c.user.username}?`, message: 'They will be signed out and cannot sign in until an admin enables the account again.', label: 'Disable account', danger: true }
    : { title: `Change role for ${c.user.username}?`, message: `${c.user.full_name} will become ${c.role === 'admin' ? 'an admin with access to user management' : 'an operator without user management'}.`, label: 'Change role', danger: false };

export const UserApprovals = () => {
  const { user: me } = useAuth();
  const [tab, setTab] = useState('');
  const [users, setUsers] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const load = useCallback(async () => {
    try {
      setUsers(await userService.listUsers(tab));
      setError('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not load users.'));
    }
  }, [tab]);

  useEffect(() => {
    load();
  }, [load]);

  const run = async (fn) => {
    setBusy(true);
    setError('');
    try {
      await fn();
      await load();
    } catch (err) {
      setError(getErrorMessage(err, 'That action failed.'));
    } finally {
      setBusy(false);
      setConfirm(null);
    }
  };

  const onAction = (type, u, role) => {
    if (type === 'approve') run(() => userService.approveUser(u.id));
    if (type === 'enable') run(() => userService.enableUser(u.id));
    if (type === 'disable') setConfirm({ type, user: u });
    if (type === 'role' && role !== u.role) setConfirm({ type, user: u, role });
  };

  const onConfirm = () =>
    run(() => (confirm.type === 'disable' ? userService.disableUser(confirm.user.id) : userService.setUserRole(confirm.user.id, confirm.role)));

  const copy = confirm && confirmCopy(confirm);

  return (
    <div className="space-y-4" data-testid="user-approvals">
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Filter users by status">
        {TABS.map((t) => (
          <button key={t.value} type="button" role="tab" aria-selected={tab === t.value} onClick={() => setTab(t.value)} data-testid={`users-tab-${t.label.toLowerCase()}`}
            className={`rounded-full px-4 py-1.5 text-sm font-semibold transition-colors duration-150 ${tab === t.value ? 'bg-brand-500 text-white' : 'bg-surface text-ink-soft border border-line hover:border-brand-200'}`}>
            {t.label}
          </button>
        ))}
      </div>
      {error && <ErrorBanner message={error} testId="users-error" />}
      {users && users.length === 0 && (
        <div className="card"><EmptyState icon={UsersIcon} title="No users in this list" description={tab === 'pending' ? 'No accounts are waiting for approval.' : 'Nothing to show for this filter.'} testId="users-empty" /></div>
      )}
      {users && users.length > 0 && (
        <div className="card overflow-x-auto">
          <table className="w-full min-w-[820px] text-left text-sm">
            <thead className="border-b border-line bg-canvas/60 text-xs font-semibold uppercase tracking-wider text-ink-faint">
              <tr>
                <th scope="col" className="px-6 py-3">User</th><th scope="col" className="px-6 py-3">Email</th><th scope="col" className="px-6 py-3">Status</th>
                <th scope="col" className="px-6 py-3">Role</th><th scope="col" className="px-6 py-3">Registered</th><th scope="col" className="px-6 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {users.map((u) => <Row key={u.id} u={u} isSelf={u.id === me?.id} busy={busy} onAction={onAction} />)}
            </tbody>
          </table>
        </div>
      )}
      <ConfirmDialog open={Boolean(confirm)} title={copy?.title} message={copy?.message} confirmLabel={copy?.label} danger={copy?.danger} loading={busy} onConfirm={onConfirm} onCancel={() => setConfirm(null)} />
    </div>
  );
};

export default UserApprovals;
