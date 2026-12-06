import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Modal } from '../common/Modal';
import { StatusBadge, RISK_LABEL } from '../common/StatusBadge';
import { ErrorBanner } from '../common/ErrorBanner';
import { Disclaimer } from '../common/Disclaimer';
import { RangeObservations, Recommendation, TopFactors } from '../prediction/Recommendation';
import { getPrediction } from '../../services/historyService';
import { getErrorMessage } from '../../services/api';
import { formatDateTime, formatPct } from '../../utils/format';
import { ALL_NUMERIC, featureLabel, formatFieldValue } from '../../utils/predictionFields';

const INPUT_KEYS = ['Machine_Type', 'AI_Supervision', ...ALL_NUMERIC.map((f) => f.key)];

const Inputs = ({ input, unit }) => (
  <section data-testid="details-inputs">
    <h3 className="text-sm font-bold text-ink">Inputs</h3>
    <dl className="mt-3 grid gap-x-6 gap-y-3 sm:grid-cols-2">
      {INPUT_KEYS.filter((k) => k in input).map((k) => (
        <div key={k} className="flex justify-between gap-3 border-b border-line/70 pb-2 text-sm">
          <dt className="text-ink-soft">{featureLabel(k)}</dt>
          <dd className="font-semibold text-ink" data-testid={`details-input-${k}`}>{formatFieldValue(k, input[k], unit)}</dd>
        </div>
      ))}
    </dl>
  </section>
);

const Body = ({ p, unit }) => (
  <div className="space-y-7">
    <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
      <StatusBadge status={p.status} testId="details-status" />
      <span className="text-sm"><span className="text-ink-soft">Probability </span><b data-testid="details-probability">{formatPct(p.failure_probability)}</b></span>
      <span className="text-sm"><span className="text-ink-soft">Risk </span><b>{RISK_LABEL[p.maintenance_risk]}</b></span>
      <span className="text-sm text-ink-soft" data-testid="details-timestamp">{formatDateTime(p.created_at)}</span>
    </div>
    <Inputs input={p.input || {}} unit={unit} />
    <RangeObservations observations={p.range_observations || []} unit={unit} />
    <TopFactors factors={p.top_factors || []} />
    <Recommendation risk={p.maintenance_risk} recommendation={p.recommendation} factors={p.top_factors || []} />
    <Disclaimer testId="details-disclaimer" />
  </div>
);

export const PredictionDetails = ({ id, unit, onClose }) => {
  const [p, setP] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    setP(null);
    setError('');
    getPrediction(id)
      .then(setP)
      .catch((err) => setError(getErrorMessage(err, 'Could not load this prediction.')));
  }, [id]);

  return (
    <Modal open={Boolean(id)} onClose={onClose} size="lg" title={p ? <span className="font-mono">{p.machine_id}</span> : 'Prediction details'} testId="prediction-details">
      {error && <ErrorBanner message={error} testId="details-error" />}
      {!p && !error && (
        <div className="flex justify-center py-10"><Loader2 className="h-6 w-6 animate-spin text-brand-500" aria-label="Loading" /></div>
      )}
      {p && <Body p={p} unit={unit} />}
    </Modal>
  );
};

export default PredictionDetails;
