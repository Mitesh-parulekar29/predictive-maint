import { ShieldCheck } from 'lucide-react';
import { Brand } from './Brand';
import { ThemeToggle } from './ThemeToggle';
import { SystemStatus } from './SystemStatus';

const ConsolePanel = () => (
  <section className="relative hidden overflow-hidden bg-console px-14 py-12 text-white lg:flex lg:flex-col lg:justify-between">
    <div
      className="pointer-events-none absolute inset-0 opacity-[0.08]"
      style={{ backgroundImage: 'linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)', backgroundSize: '32px 32px' }}
      aria-hidden="true"
    />
    <div className="relative"><Brand inverted /></div>
    <div className="relative max-w-md">
      <p className="text-sm font-semibold text-brand-200">Maintenance control room</p>
      <h2 className="mt-4 text-4xl font-extrabold leading-tight tracking-tight">Spot risky machines before the shift does.</h2>
      <p className="mt-4 text-sm leading-relaxed text-white/70">
        Screen readings against a trained model, watch every machine's week, and decide where to inspect first.
      </p>
      <div className="mt-8 inline-flex rounded-card border border-white/10 bg-white/5 px-4 py-3 [&_*]:text-white/80">
        <SystemStatus />
      </div>
    </div>
    <div className="relative flex items-start gap-3 rounded-card border border-white/10 bg-white/5 p-4">
      <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-brand-200" aria-hidden="true" />
      <p className="text-xs leading-relaxed text-white/70">
        Results are screening estimates, not confirmed failures. New accounts are reviewed by an admin before first sign-in.
      </p>
    </div>
  </section>
);

export const AuthLayout = ({ title, subtitle, children }) => (
  <div className="grid min-h-full lg:grid-cols-[1.05fr_1fr]">
    <ConsolePanel />
    <section className="console-grid relative flex items-center justify-center px-5 py-12 sm:px-10">
      <ThemeToggle className="absolute right-5 top-5" />
      <div className="w-full max-w-sm animate-fade-up rounded-card border border-line bg-surface p-6 shadow-card sm:p-8">
        <div className="mb-8 lg:hidden"><Brand /></div>
        <h1 className="text-3xl font-extrabold tracking-tight text-ink">{title}</h1>
        {subtitle && <p className="mt-2 text-sm text-ink-soft">{subtitle}</p>}
        <div className="mt-8">{children}</div>
        <SystemStatus showClock={false} className="mt-8 border-t border-line pt-4 lg:hidden" />
      </div>
    </section>
  </div>
);

export default AuthLayout;
