import { Search } from 'lucide-react';
import { SelectField } from '../common/SelectField';

const RISKS = [
  { value: '', label: 'All' },
  { value: 'HIGH', label: 'High' },
  { value: 'MEDIUM', label: 'Moderate' },
  { value: 'LOW', label: 'Low' },
];

const RESULTS = [
  { value: '', label: 'All' },
  { value: 'Critical', label: 'Critical' },
  { value: 'At Risk', label: 'At Risk' },
  { value: 'Healthy', label: 'Healthy' },
];

export const HistoryFilters = ({ filters, onChange }) => {
  const set = (k) => (e) => onChange({ ...filters, [k]: e.target.value });
  return (
    <div className="card grid gap-4 p-5 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr_1fr]" data-testid="history-filters">
      <div>
        <label htmlFor="search-machine" className="field-label">Search Machine ID</label>
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" aria-hidden="true" />
          <input id="search-machine" type="search" value={filters.machine_id} onChange={set('machine_id')} placeholder="e.g. M-104" className="field-input pl-9 font-mono" data-testid="history-search-input" />
        </div>
      </div>
      <SelectField id="risk-filter" label="Risk Level" options={RISKS} value={filters.risk} onChange={set('risk')} />
      <SelectField id="result-filter" label="Result" options={RESULTS} value={filters.result} onChange={set('result')} />
      <div>
        <label htmlFor="start-date" className="field-label">From</label>
        <input id="start-date" type="date" value={filters.start_date} max={filters.end_date || undefined} onChange={set('start_date')} className="field-input" data-testid="history-start-date" />
      </div>
      <div>
        <label htmlFor="end-date" className="field-label">To</label>
        <input id="end-date" type="date" value={filters.end_date} min={filters.start_date || undefined} onChange={set('end_date')} className="field-input" data-testid="history-end-date" />
      </div>
    </div>
  );
};

export default HistoryFilters;
