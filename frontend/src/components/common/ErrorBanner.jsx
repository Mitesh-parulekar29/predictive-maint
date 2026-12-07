import { AlertCircle, RotateCw } from 'lucide-react';

export const ErrorBanner = ({ message, onRetry, testId = 'error-banner' }) => (
  <div
    role="alert"
    data-testid={testId}
    className="flex flex-wrap items-center justify-between gap-3 rounded-card border border-critical/20 bg-critical-soft px-4 py-3 text-sm font-medium text-critical"
  >
    <span className="flex items-start gap-2.5">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      {message}
    </span>
    {onRetry && (
      <button
        type="button"
        onClick={onRetry}
        data-testid={`${testId}-retry-btn`}
        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1 font-semibold hover:bg-surface/60"
      >
        <RotateCw className="h-3.5 w-3.5" aria-hidden="true" /> Retry
      </button>
    )}
  </div>
);

export default ErrorBanner;
