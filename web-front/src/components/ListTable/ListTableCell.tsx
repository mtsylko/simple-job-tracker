import type { ReactNode } from 'react';

import { ROW_CELL } from '@/lib/row-open';
import { cn } from '@job-tracker/ui/lib/utils';

import { LIST_TABLE_CELL_CLASS } from './list-table-classes';

/** A column that takes its own clicks: a click anywhere in it goes to the `ROW_OPENER` inside, not to the row's. */
export function ListTableCell({
  fitLabel,
  className,
  children
}: {
  /** Only as wide as this header label, centred; without it the cell fills its column. */
  fitLabel?: string;
  /** To hide it, `hidden` plus a breakpoint's `flex` (filling) or `grid` (fitting). */
  className?: string;
  children: ReactNode;
}) {
  if (fitLabel === undefined) {
    return (
      <div
        {...ROW_CELL}
        className={cn(
          LIST_TABLE_CELL_CLASS,
          // Half the row's gap-x-3 on each side, so the column meets its neighbours
          '-mx-1.5 flex min-w-0 flex-col justify-center px-1.5',
          className
        )}
      >
        {children}
      </div>
    );
  }

  return (
    <div
      {...ROW_CELL}
      className={cn(
        LIST_TABLE_CELL_CLASS,
        'grid place-items-center justify-self-center px-2',
        className
      )}
    >
      {/* An invisible copy of the header's text sets the width; text-xs as in ListTableLabels */}
      <span
        aria-hidden="true"
        className="invisible col-start-1 row-start-1 h-0 text-xs"
      >
        {fitLabel}
      </span>
      <span className="col-start-1 row-start-1 flex">{children}</span>
    </div>
  );
}
