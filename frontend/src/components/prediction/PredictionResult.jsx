import { Lightbulb } from 'lucide-react';
import { StatusBadge, RISK_LABEL } from '../common/StatusBadge';
import { Disclaimer } from '../common/Disclaimer';
import { RangeObservations, Recommendation, TopFactors } from './Recommendation';
import { formatDateTime, formatPct } from '../../utils/format';
import { MEANING } from '../../utils/predictionFields';

const RISK_TONE = { HIGH: 'text-critical', MEDIUM: 'text-risk', LOW: 'text-healthy' };

const Tile = ({ label, value, tone = 'text-ink', testId }) => (
  <div className="rounded-lg border border-line bg-canvas/60 p-4">
    <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">{label}</p>
    <p className={`mt-1.5 text-xl font-extrabold tracking-tight ${tone}`} data-testid={testId}>{value}</p>
  </div>
);

export const PredictionResult = ({ result, unit }) => (
  <div className="card animate-fade-up space-y-7 p-6 sm:p-8" data-testid="prediction-result">
    <div className="flex flex-wrap items-start justify-between gap-3">
      <div>
        <p className="text-xs font-semibold uppercase tracking-wider text-ink-faint">Screening result</p>
        <p className="mt-1 font-mono text-sm text-ink" data-testid="result-machine-id">{result.machine_id}</p>
        <p className="mt-0.5 text-xs text-ink-faint">{formatDateTime(result.created_at)}</p>
      </div>
      <StatusBadge status={result.status} testId="result-status-badge" />
    </div>
    <div className="grid gap-3 sm:grid-cols-3">
      <Tile label="Failure Probability" value={formatPct(result.failure_probability)} testId="result-probability" />
      <Tile label="Predicted Status" value={result.status} testId="result-status" />
      <Tile label="Risk Level" value={RISK_LABEL[result.maintenance_risk]} tone={RISK_TONE[result.maintenance_risk]} testId="result-risk" />
    </div>
    <div className="flex gap-3 rounded-lg border border-brand-100 bg-brand-50 p-4" data-testid="what-this-means">
      <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
      <div>
        <p className="text-sm font-bold text-brand-700">What this means</p>
        <p className="mt-1 text-sm leading-relaxed text-ink-soft">{MEANING[result.maintenance_risk]}</p>
      </div>
    </div>
    <TopFactors factors={result.top_factors || []} />
    <RangeObservations observations={result.range_observations || []} unit={unit} />
    <Recommendation risk={result.maintenance_risk} recommendation={result.recommendation} factors={result.top_factors || []} />
    <Disclaimer />
  </div>
);

export default PredictionResult;
