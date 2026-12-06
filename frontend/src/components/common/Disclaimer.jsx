import { Info } from 'lucide-react';

export const SCREENING_NOTE =
  'This is a screening estimate, not a confirmed failure. Many flagged machines in testing did not fail.';

export const Disclaimer = ({ testId = 'screening-disclaimer' }) => (
  <p data-testid={testId} className="flex items-start gap-2 rounded-lg bg-canvas px-3.5 py-3 text-xs leading-relaxed text-ink-soft">
    <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-ink-faint" aria-hidden="true" />
    {SCREENING_NOTE}
  </p>
);

export default Disclaimer;
