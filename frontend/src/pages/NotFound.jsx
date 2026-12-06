import { Link } from 'react-router-dom';
import { Compass } from 'lucide-react';
import { EmptyState } from '../components/common/EmptyState';

export default function NotFound() {
  return (
    <div className="card" data-testid="not-found-page">
      <EmptyState
        icon={Compass}
        title="Page not found"
        description="This address doesn't match any page in Maintenance."
        action={<Link to="/dashboard" className="text-sm font-semibold text-brand-600 hover:text-brand-700" data-testid="not-found-home-link">Go to Dashboard</Link>}
      />
    </div>
  );
}
