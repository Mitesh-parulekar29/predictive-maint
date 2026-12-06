export const PageShell = ({ heading, subheading, actions, children, testId }) => (
  <div className="animate-fade-up space-y-8" data-testid={testId}>
    {(heading || actions) && (
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          {heading && <h2 className="text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">{heading}</h2>}
          {subheading && <p className="mt-1.5 text-sm text-ink-soft">{subheading}</p>}
        </div>
        {actions}
      </div>
    )}
    {children}
  </div>
);

export default PageShell;
