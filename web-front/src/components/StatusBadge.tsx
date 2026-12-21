import { statusBadgeStyle } from '@/features/jobs/status-badge-colors';
import { cn } from '@job-tracker/ui/lib/utils';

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
