import { Activity, BellRing, Cpu, Factory, FileBarChart, ScrollText, Settings, Users } from 'lucide-react';

export const NAV = [
  { to: '/floor', label: 'Plant floor', short: 'Floor', icon: Factory },
  { to: '/machines', label: 'Machines', short: 'Machines', icon: Cpu },
  { to: '/run-check', label: 'Run a check', short: 'Check', icon: Activity },
  { to: '/alerts', label: 'Alerts', short: 'Alerts', icon: BellRing },
  { to: '/check-log', label: 'Check log', icon: ScrollText },
  { to: '/reports', label: 'Reports', icon: FileBarChart },
  { to: '/settings', label: 'Settings', icon: Settings },
];

export const ADMIN_NAV = [{ to: '/people', label: 'People', icon: Users }];

export const TITLES = {
  '/floor': 'Plant floor',
  '/machines': 'Machines',
  '/run-check': 'Run a check',
  '/alerts': 'Alerts',
  '/check-log': 'Check log',
  '/reports': 'Reports',
  '/settings': 'Settings',
  '/people': 'People',
};

export const titleFor = (pathname) =>
  TITLES[pathname] || (pathname.startsWith('/machines/') ? 'Machine week view' : 'PredictX');
