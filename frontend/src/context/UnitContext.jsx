import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import * as settingsService from '../services/settingsService';

const UnitContext = createContext(null);

const offKey = (userId) => `maintenance.autoRefreshOff.${userId}`;

export function UnitProvider({ children }) {
  const { status, user } = useAuth();
  const [settings, setSettings] = useState(null);
  const [refreshOff, setRefreshOff] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status !== 'authenticated') {
      setSettings(null);
      return;
    }
    setRefreshOff(localStorage.getItem(offKey(user?.id)) === '1');
    settingsService.getSettings().then(setSettings).catch(() => setError('Could not load your settings.'));
  }, [status, user?.id]);

  const updateSettings = useCallback(async (partial) => {
    setSaving(true);
    setError('');
    try {
      const saved = await settingsService.updateSettings(partial);
      setSettings((prev) => ({ ...prev, ...saved }));
      return saved;
    } catch (err) {
      setError(err?.response?.data?.error || 'Could not save settings.');
      throw err;
    } finally {
      setSaving(false);
    }
  }, []);

  const setAutoRefresh = useCallback(
    async (value) => {
      if (value === 'off') {
        localStorage.setItem(offKey(user?.id), '1');
        setRefreshOff(true);
        return;
      }
      await updateSettings({ dashboard_refresh: Number(value) });
      localStorage.removeItem(offKey(user?.id));
      setRefreshOff(false);
    },
    [updateSettings, user?.id]
  );

  const unit = settings?.temperature_unit === 'K' ? 'K' : 'C';
  const setUnit = useCallback((u) => updateSettings({ temperature_unit: u }), [updateSettings]);
  const refreshSeconds = refreshOff ? null : settings?.dashboard_refresh || null;

  const value = useMemo(
    () => ({
      unit,
      setUnit,
      settings,
      updateSettings,
      refreshSeconds,
      refreshOff,
      setAutoRefresh,
      saving,
      error,
      ready: settings !== null,
    }),
    [unit, setUnit, settings, updateSettings, refreshSeconds, refreshOff, setAutoRefresh, saving, error]
  );

  return <UnitContext.Provider value={value}>{children}</UnitContext.Provider>;
}

export const useUnits = () => useContext(UnitContext);
