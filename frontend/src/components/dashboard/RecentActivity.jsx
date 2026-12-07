import { Link } from 'react-router-dom';
import { StatusBadge } from '../common/StatusBadge';
import { relativeTime } from '../../utils/format';

export const RecentActivity = ({ items, machineNames }) => (
  <div className="card overflow-hidden" data-testid="recent-activity">
    <div className="flex flex-wrap items-center justify-between gap-3 px-6 pb-4 pt-6">
      <div>
        <h3 className="text-base font-bold md:text-lg">Recent Machine Activity</h3>
        <p className="text-xs text-ink-faint">Last 10 predictions</p>
      </div>
      <Link to="/check-log" className="text-sm font-semibold text-brand-600 hover:text-brand-700" data-testid="view-all-history-link">
        View check log
      </Link>
    </div>
    {items.length === 0 ? (
      <p className="px-6 pb-8 text-sm text-ink-soft" data-testid="recent-activity-empty">No predictions yet.</p>
    ) : (
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <thead className="border-y border-line bg-surface-2/60 text-xs font-semibold uppercase tracking-wider text-ink-faint">
            <tr>
              <th scope="col" className="px-6 py-3">Machine ID</th>
              <th scope="col" className="px-6 py-3">Machine Name</th>
              <th scope="col" className="px-6 py-3">Health Status</th>
              <th scope="col" className="px-6 py-3">Last Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {items.map((a) => (
              <tr key={a.id} className="transition-colors duration-150 hover:bg-surface-2/60" data-testid={`activity-row-${a.id}`}>
                <td className="px-6 py-3.5 font-mono text-[13px] font-medium"><Link to={`/machines/${encodeURIComponent(a.machine_id)}`} className="text-brand-600 hover:underline" data-testid={`activity-machine-link-${a.id}`}>{a.machine_id}</Link></td>
                <td className="px-6 py-3.5 text-ink-soft">{machineNames[a.machine_id] || 'Not registered'}</td>
                <td className="px-6 py-3.5"><StatusBadge status={a.status} /></td>
                <td className="px-6 py-3.5 text-ink-soft" title={a.created_at}>{relativeTime(a.created_at)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    )}
  </div>
);

export default RecentActivity;
