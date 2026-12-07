import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAlerts } from '../../context/AlertContext';
import { Brand } from './Brand';
import { ADMIN_NAV, NAV } from './navItems';

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors duration-150 ${
    isActive ? 'bg-brand-50 text-brand-600' : 'text-ink-soft hover:bg-surface-2 hover:text-ink'
  }`;

const useIsDesktop = () => {
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia('(min-width: 1024px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  return isDesktop;
};

const OperatorFooter = () => {
  const { user } = useAuth();
  return (
    <div className="mt-auto rounded-card border border-line bg-surface-2 px-3.5 py-3" data-testid="sidebar-operator">
      <p className="truncate text-sm font-bold text-ink">{user?.full_name}</p>
      <p className="flex items-center gap-1.5 text-xs capitalize text-ink-soft">
        <span className="led bg-healthy text-healthy" aria-hidden="true" /> {user?.role} on shift
      </p>
    </div>
  );
};

export const Sidebar = ({ open, onClose }) => {
  const { isAdmin } = useAuth();
  const { unreadCount } = useAlerts();
  const items = isAdmin ? [...NAV, ...ADMIN_NAV] : NAV;
  const isDesktop = useIsDesktop();
  const hidden = !isDesktop && !open;

  return (
    <>
      {open && <div className="fixed inset-0 z-40 bg-black/50 lg:hidden" onClick={onClose} aria-hidden="true" />}
      <aside
        data-testid="sidebar"
        aria-hidden={hidden || undefined}
        inert={hidden ? '' : undefined}
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-line bg-surface px-4 py-6 transition-transform duration-200 lg:static lg:z-auto lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-2">
          <Link to="/floor" onClick={onClose} aria-label="PredictX home" data-testid="sidebar-brand-link" className="rounded-lg">
            <Brand />
          </Link>
          <button type="button" onClick={onClose} aria-label="Close navigation" data-testid="sidebar-close-btn" className="rounded-lg p-1.5 text-ink-soft hover:bg-surface-2 lg:hidden">
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav aria-label="Main" className="mt-10 flex flex-col gap-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={linkClass} onClick={onClose} data-testid={`nav-${to.slice(1)}`}>
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              <span className="flex-1">{label}</span>
              {to === '/alerts' && unreadCount > 0 && (
                <span className="readout rounded-full bg-critical px-1.5 py-0.5 text-[10px] font-bold text-white" data-testid="nav-alerts-count">{unreadCount}</span>
              )}
            </NavLink>
          ))}
        </nav>
        <OperatorFooter />
      </aside>
    </>
  );
};

export default Sidebar;
