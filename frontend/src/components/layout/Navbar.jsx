import { UnitToggle } from './UnitToggle';
import { UserMenu } from './UserMenu';
import { ThemeToggle } from './ThemeToggle';
import { SystemStatus } from './SystemStatus';
import { Brand } from './Brand';
import { AlertBell } from '../alerts/AlertBell';

export const Navbar = ({ title }) => (
  <header className="sticky top-0 z-20 border-b border-line bg-surface/90 backdrop-blur-md">
    <div className="flex h-16 items-center justify-between gap-3 px-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <span className="lg:hidden"><Brand /></span>
        <h1 data-testid="page-title" className="hidden truncate text-lg font-bold tracking-tight text-ink sm:text-xl lg:block">
          {title}
        </h1>
      </div>
      <div className="flex items-center gap-2 sm:gap-3">
        <SystemStatus className="mr-2 hidden xl:flex" />
        <AlertBell />
        <UnitToggle />
        <ThemeToggle />
        <UserMenu />
      </div>
    </div>
    <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-2 lg:hidden">
      <p className="truncate text-sm font-bold text-ink" data-testid="page-title-mobile">{title}</p>
      <SystemStatus showClock={false} className="gap-3 text-[11px]" />
    </div>
  </header>
);

export default Navbar;
