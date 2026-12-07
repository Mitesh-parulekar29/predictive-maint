import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogOut, UserRound } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const initials = (name = '') =>
  name
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((p) => p[0].toUpperCase())
    .join('') || '?';

export const UserMenu = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [error, setError] = useState('');
  const ref = useRef(null);

  useEffect(() => {
    const onDoc = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onDoc);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDoc);
      document.removeEventListener('keydown', onKey);
    };
  }, []);

  const itemClass = 'flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm font-medium text-ink hover:bg-brand-50 focus-visible:bg-brand-50';

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((o) => !o)}
        data-testid="avatar-menu-btn"
        className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-500 text-xs font-bold text-white transition-transform duration-150 hover:scale-105"
      >
        {initials(user?.full_name || user?.username)}
      </button>
      {open && (
        <div role="menu" data-testid="avatar-menu" className="absolute right-0 top-11 z-50 w-56 animate-fade-up rounded-card border border-line bg-surface p-1.5 shadow-pop">
          <div className="border-b border-line px-3 pb-2.5 pt-1.5">
            <p className="truncate text-sm font-bold text-ink" data-testid="avatar-menu-name">{user?.full_name}</p>
            <p className="truncate text-xs capitalize text-ink-faint" data-testid="avatar-menu-role">{user?.role}</p>
          </div>
          <div className="pt-1.5">
            <button role="menuitem" type="button" className={itemClass} data-testid="menu-profile-btn" onClick={() => { setOpen(false); navigate('/settings'); }}>
              <UserRound className="h-4 w-4 text-ink-soft" aria-hidden="true" /> Profile
            </button>
            <button role="menuitem" type="button" className={itemClass} data-testid="menu-logout-btn" onClick={() => logout().catch(() => setError('Logout failed. Check your connection and try again.'))}>
              <LogOut className="h-4 w-4 text-ink-soft" aria-hidden="true" /> Logout
            </button>
            {error && <p role="alert" className="px-3 pb-1.5 pt-1 text-xs font-medium text-critical" data-testid="logout-error">{error}</p>}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenu;
