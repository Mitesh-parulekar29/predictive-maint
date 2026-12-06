import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useUnits } from './UnitContext';
import useAutoRefresh from '../hooks/useAutoRefresh';
import * as alertService from '../services/alertService';

const AlertContext = createContext(null);

export function AlertProvider({ children }) {
  const { settings, refreshSeconds } = useUnits();
  const [alerts, setAlerts] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [pulseKey, setPulseKey] = useState(0);
  const [error, setError] = useState('');
  const seen = useRef(new Set());
  const initialized = useRef(false);
  const prefsRef = useRef(settings?.notifications);

  useEffect(() => {
    prefsRef.current = settings?.notifications;
  }, [settings?.notifications]);

  const refreshAlerts = useCallback(async () => {
    try {
      const data = await alertService.listAlerts({ resolved: false, limit: 50 });
      const list = data.alerts || [];
      if (initialized.current && prefsRef.current) {
        const prefs = prefsRef.current;
        const fresh = list.filter((a) => !seen.current.has(a.id) && !a.acknowledged);
        const allowed = fresh.filter((a) =>
          a.severity === 'critical' ? prefs.critical_alerts !== false : prefs.warning_alerts !== false
        );
        if (fresh.length) setPulseKey((k) => k + 1);
        if (allowed.length) setToasts((t) => [...allowed.map((a) => ({ ...a, toastId: `${a.id}-${Date.now()}` })), ...t].slice(0, 4));
      }
      list.forEach((a) => seen.current.add(a.id));
      initialized.current = true;
      setAlerts(list);
      setError('');
    } catch {
      setError('Could not load alerts.');
    }
  }, []);

  useEffect(() => {
    refreshAlerts();
  }, [refreshAlerts]);

  useAutoRefresh(refreshAlerts, refreshSeconds);

  const dismissToast = useCallback((toastId) => setToasts((t) => t.filter((x) => x.toastId !== toastId)), []);

  const updateAlert = useCallback(
    async (id, payload) => {
      await alertService.updateAlert(id, payload);
      await refreshAlerts();
    },
    [refreshAlerts]
  );

  const unreadCount = alerts.filter((a) => !a.acknowledged).length;

  const value = useMemo(
    () => ({ alerts, unreadCount, toasts, pulseKey, error, refreshAlerts, dismissToast, updateAlert }),
    [alerts, unreadCount, toasts, pulseKey, error, refreshAlerts, dismissToast, updateAlert]
  );

  return <AlertContext.Provider value={value}>{children}</AlertContext.Provider>;
}

export const useAlerts = () => useContext(AlertContext);
