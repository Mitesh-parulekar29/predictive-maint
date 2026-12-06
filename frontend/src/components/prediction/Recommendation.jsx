import { Search, TrendingUp, Ruler } from 'lucide-react';
import { featureLabel, FIELD_BY_KEY, fieldUnit, inspectionHint } from '../../utils/predictionFields';
import { round, toDisplayTemp } from '../../utils/format';

const Block = ({ icon: Icon, title, children, testId }) => (
  <section data-testid={testId}>
    <h3 className="flex items-center gap-2 text-sm font-bold text-ink">
      <Icon className="h-4 w-4 text-brand-500" aria-hidden="true" /> {title}
    </h3>
    <div className="mt-3">{children}</div>
  </section>
);

export const TopFactors = ({ factors }) => {
  const max = Math.max(...factors.map((f) => f.impact), 0.0001);
  return (
    <Block icon={TrendingUp} title="Sensors pushing risk up" testId="top-factors">
      {factors.length === 0 ? (
        <p className="text-sm text-ink-soft" data-testid="top-factors-empty">No input pushed the risk up for this reading.</p>
      ) : (
        <ul className="space-y-2.5">
          {factors.map((f) => (
            <li key={f.feature}>
              <div className="flex justify-between text-sm">
                <span className="font-medium text-ink">{featureLabel(f.feature)}</span>
                <span className="font-mono text-xs text-ink-soft">+{f.impact}</span>
              </div>
              <div className="mt-1 h-1.5 rounded-full bg-canvas">
                <div className="h-1.5 rounded-full bg-brand-500" style={{ width: `${(f.impact / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Block>
  );
};

const describeObservation = (o, unit) => {
  const field = FIELD_BY_KEY[o.feature];
  const conv = (v) => (field?.kind === 'temp' ? round(toDisplayTemp(v, unit), 2) : v);
  const u = field ? fieldUnit(field, unit) : '';
  return `${featureLabel(o.feature)} (${conv(o.value)}${u ? ` ${u}` : ''}) is ${o.direction} the training range (${conv(o.training_min)} to ${conv(o.training_max)}${u ? ` ${u}` : ''}).`;
};

export const RangeObservations = ({ observations, unit }) => (
  <Block icon={Ruler} title="Range observations" testId="range-observations">
    {observations.length === 0 ? (
      <p className="text-sm text-ink-soft" data-testid="range-observations-empty">All inputs are inside the training data range.</p>
    ) : (
      <ul className="space-y-2">
        {observations.map((o) => (
          <li key={o.feature} className="rounded-lg bg-risk-soft px-3 py-2 text-sm text-risk">
            {describeObservation(o, unit)}
          </li>
        ))}
      </ul>
    )}
  </Block>
);

export const Recommendation = ({ risk, recommendation, factors }) => {
  const hints = [...new Set(factors.map((f) => inspectionHint(f.feature)).filter(Boolean))];
  return (
    <Block icon={Search} title="Suggested inspection areas" testId="inspection-areas">
      <p className="text-sm font-medium text-ink" data-testid="recommendation-text">{recommendation}</p>
      {hints.length > 0 && risk !== 'LOW' ? (
        <ul className="mt-3 space-y-1.5 text-sm text-ink-soft">
          {hints.map((h) => (
            <li key={h} className="flex gap-2">
              <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-ink-faint" aria-hidden="true" />
              {h}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-2 text-sm text-ink-soft">
          {risk === 'LOW' ? 'No extra checks suggested beyond routine monitoring.' : 'No specific inputs stood out; follow your standard inspection routine.'}
        </p>
      )}
      <p className="mt-3 text-xs text-ink-faint">These areas come from the inputs that raised the score. They do not mean a component is damaged.</p>
    </Block>
  );
};

export default Recommendation;
