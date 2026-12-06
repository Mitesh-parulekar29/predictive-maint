import { useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import { Navbar } from './Navbar';

const TITLES = {
  '/dashboard': 'Dashboard',
  '/predict-failure': 'Predict Failure',
  '/history': 'Machine History',
  '/reports': 'Reports',
  '/settings': 'Settings',
  '/users': 'Users',
};

export const MainLayout = () => {
  const [open, setOpen] = useState(false);
  const { pathname } = useLocation();
  return (
    <div className="flex h-full">
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <div className="flex min-w-0 flex-1 flex-col overflow-y-auto">
        <Navbar title={TITLES[pathname] || 'Maintenance'} onMenu={() => setOpen(true)} />
        <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-8 sm:px-8 sm:py-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default MainLayout;
