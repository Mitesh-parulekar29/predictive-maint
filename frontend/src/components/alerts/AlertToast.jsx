import { useEffect } from 'react';
import { AlertTriangle, OctagonAlert, X } from 'lucide-react';
import { useAlerts } from '../../context/AlertContext';

const Toast = ({ t, onDismiss }) => {
  const critical = t.severity === 'critical';

  useEffect(() => {
    if (critical) return undefined;
    const id = setTimeout(() => onDismiss(t.toastId), 6000);
    return () => clearTimeout(id);
  }, [critical, onDismiss, t.toastId]);

  const Icon = critical ? OctagonAlert : AlertTriangle;
  return (
    <div
      role={critical ? 'alert' : 'status'}
      data-testid={`alert-toast-${t.id}`}
      className="pointer-events-auto relative flex w-[min(92vw,360px)] animate-toast-in gap-3 overflow-hidden rounded-card border border-line bg-surface py-3.5 pl-5 pr-3 shadow-pop"
    >
      <span className={`absolute inset-y-0 left-0 w-1 ${critical ? 'bg-critical' : 'bg-risk'}`} aria-hidden="true" />
      <Icon className={`mt-0.5 h-5 w-5 shrink-0 ${critical ? 'text-critical' : 'text-risk'}`} aria-hidden="true" />
      <div className="min-w-0 flex-1">
        <p className="text-sm font-bold text-ink">{t.title}</p>
        <p className="mt-0.5 truncate text-xs text-ink-soft" title={t.description}>{t.description}</p>
      </div>
      <button type="button" onClick={() => onDismiss(t.toastId)} aria-label="Dismiss alert" data-testid={`alert-toast-dismiss-${t.id}`} className="h-7 w-7 shrink-0 rounded-lg text-ink-faint hover:bg-canvas hover:text-ink">
        <X className="mx-auto h-4 w-4" />
      </button>
    </div>
  );
};

export const AlertToast = () => {
  const { toasts, dismissToast } = useAlerts();
  return (
    <div className="pointer-events-none fixed right-4 top-20 z-[70] flex flex-col gap-3" aria-live="polite" data-testid="alert-toast-stack">
      {toasts.map((t) => <Toast key={t.toastId} t={t} onDismiss={dismissToast} />)}
    </div>
  );
};

export default AlertToast;
