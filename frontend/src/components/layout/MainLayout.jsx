import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';
import { BottomNav } from './BottomNav';
import { titleFor } from './navItems';

export const MainLayout = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  return (
    <div className="flex h-full">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="console-grid flex min-w-0 flex-1 flex-col overflow-y-auto">
        <Navbar title={titleFor(pathname)} />
        <main className="mx-auto w-full max-w-[1360px] flex-1 px-4 pb-28 pt-6 sm:px-8 sm:pt-10 lg:pb-12">
          <Outlet />
        </main>
      </div>
      <BottomNav onMore={() => setOpen(true)} />
    </div>
  );
};

export default MainLayout;
