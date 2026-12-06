import { Menu } from 'lucide-react';
import { UnitToggle } from './UnitToggle';
import { UserMenu } from './UserMenu';
import { AlertBell } from '../alerts/AlertBell';

export const Navbar = ({ title, onMenu }) => (
  <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-4 border-b border-line bg-white/85 px-4 backdrop-blur-md sm:px-8">
    <div className="flex min-w-0 items-center gap-3">
      <button
        type="button"
        onClick={onMenu}
        aria-label="Open navigation"
        data-testid="mobile-menu-btn"
        className="rounded-lg p-2 text-ink-soft hover:bg-canvas lg:hidden"
      >
        <Menu className="h-5 w-5" />
      </button>
      <h1 data-testid="page-title" className="truncate text-lg font-bold tracking-tight text-ink sm:text-xl">
        {title}
      </h1>
    </div>
    <div className="flex items-center gap-2 sm:gap-3">
      <AlertBell />
      <UnitToggle />
      <UserMenu />
    </div>
  </header>
);

export default Navbar;
