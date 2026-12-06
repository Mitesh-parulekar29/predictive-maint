import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { useAuth } from './AuthContext';
import * as settingsService from '../services/settingsService';

const UnitContext = createContext(null);

export function UnitProvider({ children }) {
  const { status } = useAuth();
  const [settings, setSettings] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (status !== 'authenticated') {
      setSettings(null);
      return;
    }
    settingsService.getSettings().then(setSettings).catch(() => setError('Could not load your settings.'));
  }, [status]);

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

  const unit = settings?.temperature_unit === 'K' ? 'K' : 'C';
  const setUnit = useCallback((u) => updateSettings({ temperature_unit: u }), [updateSettings]);

  const value = useMemo(
    () => ({ unit, setUnit, settings, updateSettings, saving, error, ready: settings !== null }),
    [unit, setUnit, settings, updateSettings, saving, error]
  );

  return <UnitContext.Provider value={value}>{children}</UnitContext.Provider>;
}

export const useUnits = () => useContext(UnitContext);
