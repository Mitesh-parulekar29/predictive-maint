import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Activity } from 'lucide-react';
import { PageShell } from '../components/common/PageShell';
import { EmptyState } from '../components/common/EmptyState';
import { ErrorBanner } from '../components/common/ErrorBanner';
import { Disclaimer } from '../components/common/Disclaimer';
import { PredictionForm } from '../components/prediction/PredictionForm';
import { PredictionResult } from '../components/prediction/PredictionResult';
import { useUnits } from '../context/UnitContext';
import { useAlerts } from '../context/AlertContext';
import { listMachines } from '../services/dashboardService';
import { predict } from '../services/predictionService';
import { getErrorMessage } from '../services/api';

export default function PredictFailure() {
  const { unit } = useUnits();
  const [params] = useSearchParams();
  const { refreshAlerts } = useAlerts();
  const [machines, setMachines] = useState([]);
  const [result, setResult] = useState(null);
  const [apiErrors, setApiErrors] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [knownRanges, setKnownRanges] = useState({});

  useEffect(() => {
    listMachines()
      .then((d) => setMachines(d.machines || []))
      .catch(() => setMachines([]));
  }, []);

  const onSubmit = async (payload) => {
    setLoading(true);
    setResult(null);
    setApiErrors([]);
    setError('');
    try {
      const r = await predict(payload);
      setResult(r);
      const flagged = (r.range_observations || []).map((o) => [o.feature, { min: o.training_min, max: o.training_max }]);
      setKnownRanges((prev) => ({ ...prev, ...Object.fromEntries(flagged) }));
      refreshAlerts();
    } catch (err) {
      const details = err?.response?.data?.details;
      setResult(null);
      if (Array.isArray(details)) setApiErrors(details);
      else setError(getErrorMessage(err, 'Prediction could not be completed.'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <PageShell heading="Run a check" subheading="Enter the machine's current readings to estimate failure risk." testId="predict-page">
      {error && <ErrorBanner message={error} testId="predict-error" />}
      <div className="grid items-start gap-6 xl:grid-cols-[1.25fr_1fr]">
        <PredictionForm initialMachineId={params.get('machine') || ''} machines={machines} unit={unit} knownRanges={knownRanges} loading={loading} apiErrors={apiErrors} onSubmit={onSubmit} onDirty={() => result && setResult(null)} />
        <div className="xl:sticky xl:top-24">
          {result ? (
            <PredictionResult result={result} unit={unit} />
          ) : (
            <div className="card space-y-4 pb-6">
              <EmptyState
                icon={Activity}
                title="No result yet"
                description="Fill in the readings and select Predict Failure. The result, the inputs that raised the score and range checks show here."
                testId="predict-result-empty"
              />
              <div className="px-6 sm:px-10">
                <Disclaimer testId="predict-empty-disclaimer" />
              </div>
            </div>
          )}
        </div>
      </div>
    </PageShell>
  );
}
