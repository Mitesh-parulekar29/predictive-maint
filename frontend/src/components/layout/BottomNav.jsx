import { NavLink } from 'react-router-dom';
import { Menu } from 'lucide-react';
import { useAlerts } from '../../context/AlertContext';
import { NAV } from './navItems';

const TABS = NAV.slice(0, 4);

const tabClass = ({ isActive }) =>
  `relative flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold transition-colors duration-150 ${
    isActive ? 'text-brand-600' : 'text-ink-soft hover:text-ink'
  }`;

export const BottomNav = ({ onMore }) => {
  const { unreadCount } = useAlerts();
  return (
    <nav
      aria-label="Quick navigation"
      data-testid="bottom-nav"
      className="fixed inset-x-0 bottom-0 z-30 flex h-16 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur lg:hidden"
    >
      {TABS.map(({ to, short, icon: Icon }) => (
        <NavLink key={to} to={to} className={tabClass} data-testid={`bottom-nav-${to.slice(1)}`}>
          {({ isActive }) => (
            <>
              <span className={`flex h-7 w-12 items-center justify-center rounded-full ${isActive ? 'bg-brand-50' : ''}`}>
                <Icon className="h-5 w-5" aria-hidden="true" />
              </span>
              {short}
              {to === '/alerts' && unreadCount > 0 && (
                <span className="readout absolute right-[22%] top-1.5 rounded-full bg-critical px-1 text-[9px] font-bold text-white">{unreadCount}</span>
              )}
            </>
          )}
        </NavLink>
      ))}
      <button type="button" onClick={onMore} className="flex flex-1 flex-col items-center justify-center gap-1 text-[11px] font-semibold text-ink-soft hover:text-ink" data-testid="bottom-nav-more-btn" aria-label="More pages">
        <span className="flex h-7 w-12 items-center justify-center"><Menu className="h-5 w-5" aria-hidden="true" /></span>
        More
      </button>
    </nav>
  );
};

export default BottomNav;
