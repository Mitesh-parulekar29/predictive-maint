import { useEffect, useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Activity, FileBarChart, History, LayoutDashboard, Settings, Users, X } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const NAV = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { to: '/predict-failure', label: 'Predict Failure', icon: Activity },
  { to: '/history', label: 'Machine History', icon: History },
  { to: '/reports', label: 'Reports', icon: FileBarChart },
  { to: '/settings', label: 'Settings', icon: Settings },
];

const ADMIN_NAV = [{ to: '/users', label: 'Users', icon: Users }];

const linkClass = ({ isActive }) =>
  `flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-semibold transition-colors duration-150 ${
    isActive ? 'bg-brand-50 text-brand-600' : 'text-ink-soft hover:bg-canvas hover:text-ink'
  }`;

const Brand = () => (
  <div className="flex items-center gap-2.5">
    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white" aria-hidden="true">
      <Activity className="h-4 w-4" strokeWidth={2.5} />
    </div>
    <span className="text-[17px] font-extrabold tracking-tight text-ink">Maintenance</span>
  </div>
);

export const Sidebar = ({ open, onClose }) => {
  const { isAdmin } = useAuth();
  const items = isAdmin ? [...NAV, ...ADMIN_NAV] : NAV;
  const [isDesktop, setIsDesktop] = useState(() => window.matchMedia('(min-width: 1024px)').matches);
  useEffect(() => {
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = (e) => setIsDesktop(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);
  const hidden = !isDesktop && !open;
  return (
    <>
      {open && (
        <div className="fixed inset-0 z-30 bg-ink/30 backdrop-blur-sm lg:hidden" onClick={onClose} aria-hidden="true" />
      )}
      <aside
        data-testid="sidebar"
        aria-hidden={hidden || undefined}
        inert={hidden ? '' : undefined}
        className={`fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-line bg-white px-4 py-6 transition-transform duration-200 lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex items-center justify-between px-2">
          <Link to="/dashboard" onClick={onClose} aria-label="Maintenance home" data-testid="sidebar-brand-link" className="rounded-lg">
            <Brand />
          </Link>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close navigation"
            data-testid="sidebar-close-btn"
            className="rounded-lg p-1.5 text-ink-soft hover:bg-canvas lg:hidden"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <nav aria-label="Main" className="mt-10 flex flex-col gap-1">
          {items.map(({ to, label, icon: Icon }) => (
            <NavLink key={to} to={to} className={linkClass} onClick={onClose} data-testid={`nav-${to.slice(1)}`}>
              <Icon className="h-[18px] w-[18px]" aria-hidden="true" />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
    </>
  );
};

export default Sidebar;
