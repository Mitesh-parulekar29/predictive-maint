import { Activity } from 'lucide-react';
import { PageShell } from '../components/common/PageShell';
import { EmptyState } from '../components/common/EmptyState';

export default function PredictFailure() {
  return (
    <PageShell heading="Run a screening" subheading="Enter sensor readings to estimate failure risk." testId="predict-page">
      <div className="card">
        <EmptyState
          icon={Activity}
          title="Prediction form not connected yet"
          description="The sensor form and result panel will appear here once the prediction inputs are confirmed against the API."
          testId="predict-empty"
        />
      </div>
    </PageShell>
  );
}
