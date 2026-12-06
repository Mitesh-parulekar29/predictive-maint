export const EmptyState = ({ icon: Icon, title, description, action, testId = 'empty-state' }) => (
  <div data-testid={testId} className="flex flex-col items-start gap-4 px-6 py-14 sm:px-10">
    {Icon && (
      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-50 text-brand-500">
        <Icon className="h-6 w-6" aria-hidden="true" />
      </div>
    )}
    <div className="max-w-md">
      <h2 className="text-base font-bold text-ink md:text-lg">{title}</h2>
      {description && <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{description}</p>}
    </div>
    {action}
  </div>
);

export default EmptyState;
