import { statusBadgeStyle } from '@/features/jobs/status-badge-colors';
import type { JobRow } from '@/features/jobs/types';
import { cn } from '@/lib/utils';

export function StatusBadge({
  status,
  color,
  className
}: {
  status: string;
  color: string;
  className?: string;
}) {
  if (!status) {
    return null;
  }
  const style = statusBadgeStyle(color);
  return (
    <span className={cn('status-badge', className)} style={style.badge}>
      <span className="status-badge-dot" style={style.dot} />
      <span className="truncate">{status}</span>
    </span>
  );
}

/** A closed application's badge: its outcome, muted, in the place of the stage. */
export function OutcomeBadge({
  outcome,
  className
}: {
  outcome: string;
  className?: string;
}) {
  return (
    <span className={cn('status-badge status-badge-closed', className)}>
      <span className="status-badge-dot" />
      <span className="truncate">{outcome}</span>
    </span>
  );
}

/** A row's pill: the outcome once one is set, unless the outcome has a column of its own; the status otherwise. */
export function RowStatusBadge({
  row,
  showOutcome,
  className
}: {
  row: JobRow;
  showOutcome: boolean;
  className?: string;
}) {
  return showOutcome && row.outcome ? (
    <OutcomeBadge outcome={row.outcome} className={className} />
  ) : (
    <StatusBadge
      status={row.status}
      color={row.statusColor}
      className={className}
    />
  );
}
