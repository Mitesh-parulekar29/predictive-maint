import { useEffect, useRef, useState } from 'react';
import { Bell, Check, CheckCheck } from 'lucide-react';
import { useAlerts } from '../../context/AlertContext';
import { relativeTime } from '../../utils/format';

const AlertItem = ({ a, onUpdate }) => {
  const [busy, setBusy] = useState(false);
  const [failed, setFailed] = useState(false);
  const act = async (payload) => {
    setBusy(true);
    setFailed(false);
    try {
      await onUpdate(a.id, payload);
    } catch {
      setFailed(true);
    } finally {
      setBusy(false);
    }
  };
  const accent = a.severity === 'critical' ? 'bg-critical' : 'bg-risk';
  return (
    <li className="relative flex gap-3 px-4 py-3" data-testid={`alert-item-${a.id}`}>
      <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${accent} ${a.acknowledged ? 'opacity-40' : ''}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-semibold text-ink">{a.title}</p>
        <p className="mt-0.5 line-clamp-2 text-xs text-ink-soft">{a.description}</p>
        <div className="mt-2 flex items-center gap-3">
          <span className="text-[11px] text-ink-faint">{relativeTime(a.created_at)}</span>
          {!a.acknowledged && (
            <button type="button" disabled={busy} onClick={() => act({ acknowledged: true })} data-testid={`alert-ack-btn-${a.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700 disabled:opacity-50">
              <Check className="h-3.5 w-3.5" aria-hidden="true" /> Acknowledge
            </button>
          )}
          <button type="button" disabled={busy} onClick={() => act({ acknowledged: true, resolved: true })} data-testid={`alert-resolve-btn-${a.id}`} className="inline-flex items-center gap-1 text-xs font-semibold text-healthy hover:opacity-80 disabled:opacity-50">
            <CheckCheck className="h-3.5 w-3.5" aria-hidden="true" /> Resolve
          </button>
        </div>
        {failed && <p role="alert" className="mt-1.5 text-xs font-medium text-critical" data-testid={`alert-update-error-${a.id}`}>Could not update this alert. Try again.</p>}
      </div>
    </li>
  );
};

export const AlertBell = () => {
  const { alerts, unreadCount, pulseKey, updateAlert, refreshAlerts, error } = useAlerts();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const close = (e) => ref.current && !ref.current.contains(e.target) && setOpen(false);
    const esc = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', esc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', esc);
    };
  }, []);

  const toggle = () => {
    if (!open) refreshAlerts();
    setOpen((o) => !o);
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={toggle}
        aria-haspopup="true"
        aria-expanded={open}
        aria-label={`Alerts, ${unreadCount} unread`}
        data-testid="alert-bell-btn"
        className="relative flex h-9 w-9 items-center justify-center rounded-full text-ink-soft transition-colors duration-150 hover:bg-canvas hover:text-ink"
      >
        <Bell key={pulseKey} className={`h-5 w-5 ${pulseKey ? 'animate-bell-pulse' : ''}`} aria-hidden="true" />
        {unreadCount > 0 && (
          <span data-testid="alert-unread-count" className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-critical px-1 text-[10px] font-bold text-white">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </button>
      {open && (
        <div data-testid="alert-dropdown" className="absolute right-0 top-11 z-50 w-[min(92vw,360px)] animate-fade-up overflow-hidden rounded-card border border-line bg-surface shadow-pop">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="text-sm font-bold">Open alerts</p>
            <span className="text-xs text-ink-faint">{unreadCount} unread</span>
          </div>
          {error && <p className="px-4 py-3 text-xs text-critical">{error}</p>}
          {alerts.length === 0 ? (
            <p className="px-4 py-8 text-center text-sm text-ink-soft" data-testid="alert-dropdown-empty">No open alerts.</p>
          ) : (
            <ul className="max-h-96 divide-y divide-line overflow-y-auto">
              {alerts.slice(0, 15).map((a) => <AlertItem key={a.id} a={a} onUpdate={updateAlert} />)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default AlertBell;
