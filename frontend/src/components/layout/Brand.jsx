import { Activity } from 'lucide-react';

export const Brand = ({ inverted = false }) => (
  <div className="flex items-center gap-2.5">
    <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-500 text-white" aria-hidden="true">
      <Activity className="h-4 w-4" strokeWidth={2.5} />
    </div>
    <span className={`text-[17px] font-extrabold tracking-tight ${inverted ? 'text-white' : 'text-ink'}`}>
      Predict<span className="text-brand-500">X</span>
    </span>
  </div>
);

export default Brand;
