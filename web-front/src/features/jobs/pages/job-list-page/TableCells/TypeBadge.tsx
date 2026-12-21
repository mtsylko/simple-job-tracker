import { NoValue } from '@job-tracker/ui/list';

export function TypeBadge({ value }: { value: string }) {
  if (!value) return <NoValue />;
  return (
    <span className="inline-flex max-w-full items-center rounded-full border border-border bg-transparent px-2 py-0.5 text-xs font-medium text-foreground/80">
      <span className="truncate">{value}</span>
    </span>
  );
}
