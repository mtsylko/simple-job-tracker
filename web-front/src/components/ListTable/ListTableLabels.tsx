import type { ReactNode } from 'react';

import { cn } from '@job-tracker/ui/lib/utils';

/** The column labels over the rows: give it the rows' grid template and one child per column, empty ones included. */
export function ListTableLabels({
  className,
  children
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={cn(
        'grid items-end gap-x-3 px-4 pb-2 pt-3 text-xs text-muted-foreground sm:px-5',
        className
      )}
    >
      {children}
    </div>
  );
}
