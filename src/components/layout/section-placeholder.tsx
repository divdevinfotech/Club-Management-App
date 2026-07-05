/**
 * Temporary placeholder for sections whose UI is built in a later phase.
 * Keeps navigation live end-to-end while the data + service layer matures.
 */
export function SectionPlaceholder({
  title,
  ruleRef,
  description,
}: {
  title: string;
  ruleRef?: string;
  description: string;
}) {
  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-semibold tracking-tight">{title}</h1>
        {ruleRef ? (
          <p className="text-xs text-muted-foreground mt-1 font-mono">
            {ruleRef}
          </p>
        ) : null}
      </header>
      <div className="rounded-xl border border-dashed border-border bg-card/50 p-10 text-center">
        <p className="text-muted-foreground max-w-md mx-auto">{description}</p>
        <p className="text-xs text-muted-foreground/70 mt-4">
          Scaffolded — UI implementation pending.
        </p>
      </div>
    </div>
  );
}
