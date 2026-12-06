import { Activity, ShieldCheck } from 'lucide-react';

export const AuthLayout = ({ title, subtitle, children }) => (
  <div className="grid min-h-full lg:grid-cols-[1.05fr_1fr]">
    <section className="relative hidden overflow-hidden bg-ink px-14 py-12 text-white lg:flex lg:flex-col lg:justify-between">
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.07]"
        style={{ backgroundImage: 'radial-gradient(#fff 1px, transparent 1px)', backgroundSize: '22px 22px' }}
        aria-hidden="true"
      />
      <div className="relative flex items-center gap-2.5">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-brand-500" aria-hidden="true">
          <Activity className="h-5 w-5" strokeWidth={2.5} />
        </div>
        <span className="text-lg font-extrabold tracking-tight">Maintenance</span>
      </div>
      <div className="relative max-w-md">
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-brand-200">Predictive maintenance</p>
        <h2 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight">
          Spot risky machines before the shift does.
        </h2>
        <p className="mt-4 text-sm leading-relaxed text-white/70">
          Screen sensor readings against a trained model, track every result, and decide where to inspect first.
        </p>
      </div>
      <div className="relative flex items-start gap-3 rounded-card border border-white/10 bg-white/5 p-4 backdrop-blur-md">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-200" aria-hidden="true" />
        <p className="text-xs leading-relaxed text-white/70">
          Results are screening estimates, not confirmed failures. New accounts are reviewed by an admin before first sign-in.
        </p>
      </div>
    </section>
    <section className="flex items-center justify-center px-5 py-12 sm:px-10">
      <div className="w-full max-w-sm animate-fade-up">
        <div className="mb-8 flex items-center gap-2.5 lg:hidden">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white" aria-hidden="true">
            <Activity className="h-4 w-4" strokeWidth={2.5} />
          </div>
          <span className="text-[17px] font-extrabold tracking-tight">Maintenance</span>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-ink-soft">{subtitle}</p>}
        <div className="mt-8">{children}</div>
      </div>
    </section>
  </div>
);

export default AuthLayout;
