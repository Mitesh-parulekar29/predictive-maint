import { useEffect, useState } from 'react';
import useAutoRefresh from '../../hooks/useAutoRefresh';
import { getHealth } from '../../services/predictionService';

const Indicator = ({ label, ok, testId }) => (
  <span className="flex items-center gap-1.5" data-testid={testId}>
    <span className={`led ${ok === null ? 'bg-ink-faint text-ink-faint' : ok ? 'bg-healthy text-healthy' : 'bg-critical text-critical'}`} aria-hidden="true" />
    <span>{label}</span>
    <span className="sr-only">{ok === null ? 'checking' : ok ? 'online' : 'offline'}</span>
  </span>
);

const useClock = () => {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, []);
  return now;
};

export const SystemStatus = ({ className = '', showClock = true }) => {
  const [health, setHealth] = useState(null);
  const [failed, setFailed] = useState(false);
  const now = useClock();

  const check = () =>
    getHealth()
      .then((h) => {
        setHealth(h);
        setFailed(false);
      })
      .catch(() => setFailed(true));

  useEffect(() => {
    check();
  }, []);
  useAutoRefresh(check, 60);

  const known = health !== null || failed;
  const api = known ? !failed : null;
  const model = known ? !failed && Boolean(health?.model?.loaded) : null;
  const db = known ? !failed && Boolean(health?.database?.connected) : null;

  return (
    <div className={`flex items-center gap-4 text-xs font-medium text-ink-soft ${className}`} data-testid="system-status">
      <Indicator label="API" ok={api} testId="status-api" />
      <Indicator label="Model" ok={model} testId="status-model" />
      <Indicator label="Database" ok={db} testId="status-db" />
      {showClock && (
        <span className="readout border-l border-line pl-4 text-ink" data-testid="status-clock" aria-label="Current time">
          {now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
        </span>
      )}
    </div>
  );
};

export default SystemStatus;
