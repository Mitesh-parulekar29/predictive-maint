import { Toggle } from '../common/Toggle';
import { SelectField } from '../common/SelectField';
import { ErrorBanner } from '../common/ErrorBanner';
import { useUnits } from '../../context/UnitContext';

const REFRESH = [
  { value: 'off', label: 'Off' },
  { value: '60', label: 'Every 1 minute' },
  { value: '300', label: 'Every 5 minutes' },
  { value: '900', label: 'Every 15 minutes' },
];

export const NotificationPreferences = () => {
  const { settings, updateSettings, saving } = useUnits();
  const n = settings?.notifications || {};
  const set = (key) => (v) => updateSettings({ notifications: { [key]: v } }).catch(() => {});
  return (
    <div className="card p-6 sm:p-8" data-testid="notification-preferences">
      <h3 className="text-base font-bold md:text-lg">Notification Preferences</h3>
      <p className="text-xs text-ink-faint">Controls the in-app alert pop-ups.</p>
      <div className="mt-2 divide-y divide-line">
        <Toggle id="pref-critical" label="Critical Failure Alerts" description="Show a pop-up when a machine is screened as Critical." checked={n.critical_alerts !== false} disabled={!settings || saving} onChange={set('critical_alerts')} />
        <Toggle id="pref-warning" label="At-Risk Machine Warnings" description="Show a pop-up when a machine is screened as At Risk." checked={n.warning_alerts !== false} disabled={!settings || saving} onChange={set('warning_alerts')} />
        <Toggle id="pref-weekly" label="Weekly Summary Report" description="Email a weekly summary." checked={false} disabled disabledReason="Requires email setup." onChange={() => {}} />
      </div>
    </div>
  );
};

export const ApplicationPreferences = () => {
  const { unit, setUnit, settings, refreshOff, setAutoRefresh, saving } = useUnits();
  const current = refreshOff ? 'off' : String(settings?.dashboard_refresh ?? '');
  const options = REFRESH.some((o) => o.value === current) || !current
    ? REFRESH
    : [...REFRESH, { value: current, label: `Every ${current} seconds (saved)` }];
  return (
    <div className="card space-y-6 p-6 sm:p-8" data-testid="application-preferences">
      <h3 className="text-base font-bold md:text-lg">Application Preferences</h3>
      <fieldset>
        <legend className="field-label">Temperature Unit</legend>
        <div className="mt-1 flex gap-3" role="radiogroup">
          {[{ v: 'C', l: 'Celsius (°C)' }, { v: 'K', l: 'Kelvin (K)' }].map((o) => (
            <button
              key={o.v}
              type="button"
              role="radio"
              aria-checked={unit === o.v}
              disabled={!settings || saving}
              onClick={() => unit !== o.v && setUnit(o.v).catch(() => {})}
              data-testid={`settings-unit-${o.v}`}
              className={`rounded-lg border px-4 py-2.5 text-sm font-semibold transition-colors duration-150 disabled:cursor-not-allowed ${
                unit === o.v ? 'border-brand-500 bg-brand-50 text-brand-700' : 'border-line bg-surface text-ink-soft hover:border-brand-200'
              }`}
            >
              {o.l}
            </button>
          ))}
        </div>
      </fieldset>
      <SelectField
        id="auto-refresh"
        label="Dashboard Auto-Refresh"
        options={options}
        value={current}
        disabled={!settings || saving}
        onChange={(e) => setAutoRefresh(e.target.value).catch(() => {})}
        helper="Also sets how often new alerts are checked. 'Off' is remembered in this browser."
        className="max-w-xs"
      />
    </div>
  );
};

export const PreferenceToggles = () => {
  const { error } = useUnits();
  return (
    <>
      {error && <ErrorBanner message={error} testId="preferences-error" />}
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <NotificationPreferences />
        <ApplicationPreferences />
      </div>
    </>
  );
};

export default PreferenceToggles;
